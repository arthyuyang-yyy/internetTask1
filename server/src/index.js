require("dotenv").config();

const express = require("express");
const apiRouter = require("./routes");
const prisma = require("./db/prisma");
const { errorHandler, notFound } = require("./middleware/errors");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use("/api", apiRouter);
app.use(notFound);
app.use(errorHandler);

const server = app.listen(port, () => {
  console.log(`图书借阅管理系统 API 已启动：http://localhost:${port}`);
});

async function closeServer() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", closeServer);
process.on("SIGTERM", closeServer);
