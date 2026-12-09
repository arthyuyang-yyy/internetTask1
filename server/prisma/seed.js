const { PrismaClient } = require("@prisma/client");
const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
const initialBooks = require("../../shared/initial-books.json");
const { hashPassword } = require("../src/lib/auth");

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  let demoUser = await prisma.user.findUnique({ where: { username: "demo-reader" } });
  if (!demoUser) {
    demoUser = await prisma.user.create({
      data: { username: "demo-reader", passwordHash: await hashPassword("reader123"), role: "STUDENT" },
    });
  } else if (!demoUser.passwordHash) {
    demoUser = await prisma.user.update({
      where: { id: demoUser.id },
      data: { passwordHash: await hashPassword("reader123") },
    });
  }

  for (const sourceBook of initialBooks) {
    const totalStock = sourceBook.copies.length;
    const availableStock = sourceBook.copies.filter((copy) => copy.status === "available").length;
    let book = await prisma.book.findFirst({
      where: { title: sourceBook.title, isActive: true },
    });
    if (!book) {
      const idInUse = await prisma.book.findUnique({ where: { id: sourceBook.id } });
      book = await prisma.book.create({
        data: {
          ...(idInUse ? {} : { id: sourceBook.id }),
          title: sourceBook.title,
          author: sourceBook.author,
          category: sourceBook.category,
          color: sourceBook.color,
          mark: sourceBook.mark,
          summary: sourceBook.summary,
          description: sourceBook.description,
          totalStock,
          availableStock,
        },
      });
    }

    for (const [copyIndex, sourceCopy] of sourceBook.copies.entries()) {
      const code = `BK-${String(book.id).padStart(3, "0")}-${String(copyIndex + 1).padStart(2, "0")}`;
      const copy = await prisma.bookCopy.upsert({
        where: { code },
        create: {
          code,
          location: sourceCopy.location,
          status: sourceCopy.status === "borrowed" ? "BORROWED" : "AVAILABLE",
          bookId: book.id,
        },
        // 不把已经借出或已经归还的实体副本状态重置为种子状态。
        update: {},
      });

      if (sourceCopy.status === "borrowed") {
        await prisma.borrowRecord.upsert({
          where: { id: `seed-${code}` },
          create: {
            id: `seed-${code}`,
            userId: demoUser.id,
            bookCopyId: copy.id,
            status: "BORROWED",
          },
          // 保留现有记录的归还状态和时间。
          update: {},
        });
      }
    }
  }

  console.log(`初始化完成：${initialBooks.length} 种图书，种子借阅用户 ${demoUser.username}。新用户可通过学号注册。`);
}

main()
  .catch((error) => {
    console.error("数据库初始化失败：", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
