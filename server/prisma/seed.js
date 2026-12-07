const { PrismaClient } = require("@prisma/client");
const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
const initialBooks = require("../../shared/initial-books.json");

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const demoUser = await prisma.user.upsert({
    where: { username: "demo-reader" },
    create: { username: "demo-reader" },
    update: {},
  });

  for (const sourceBook of initialBooks) {
    const totalStock = sourceBook.copies.length;
    const availableStock = sourceBook.copies.filter((copy) => copy.status === "available").length;
    const book = await prisma.book.upsert({
      where: { id: sourceBook.id },
      create: {
        id: sourceBook.id,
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
      // 重复运行时不覆盖用户后来编辑的书目和库存。
      update: {},
    });

    for (const sourceCopy of sourceBook.copies) {
      const copy = await prisma.bookCopy.upsert({
        where: { code: sourceCopy.code },
        create: {
          code: sourceCopy.code,
          location: sourceCopy.location,
          status: sourceCopy.status === "borrowed" ? "BORROWED" : "AVAILABLE",
          bookId: book.id,
        },
        // 不把已经借出或已经归还的实体副本状态重置为种子状态。
        update: {},
      });

      if (sourceCopy.status === "borrowed") {
        await prisma.borrowRecord.upsert({
          where: { id: `seed-${sourceCopy.code}` },
          create: {
            id: `seed-${sourceCopy.code}`,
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

  console.log(`初始化完成：${initialBooks.length} 种图书，演示账号 ${demoUser.username}。`);
}

main()
  .catch((error) => {
    console.error("数据库初始化失败：", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
