require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  const studentId = process.argv[2];
  if (!studentId) throw new Error("用法：npm.cmd run db:promote-admin -- <已注册学号>");
  const user = await prisma.user.update({ where: { username: studentId }, data: { role: "ADMIN" } });
  console.log(`已将账号 ${user.username} 设置为管理员。`);
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());
