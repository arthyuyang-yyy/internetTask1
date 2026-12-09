const express = require("express");
const prisma = require("../db/prisma");
const booksRouter = require("./books");
const { router: recordsRouter, toRecordResponse, returnRecord } = require("./borrow-records");
const { HttpError } = require("../middleware/errors");
const authRouter = require("./auth");
const { requireAuth } = require("../lib/auth");

const router = express.Router();

router.get("/health", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: "ok", database: "connected" });
});

router.use("/auth", authRouter);
router.use("/books", booksRouter);
router.use("/borrow-records", recordsRouter);

router.post("/books/:id/borrow", requireAuth, async (req, res) => {
  const bookId = Number(req.params.id);
  if (!Number.isSafeInteger(bookId) || bookId <= 0) throw new HttpError(400, "图书编号必须是正整数。", "INVALID_ID");
  const copyCode = typeof req.body?.copyCode === "string" ? req.body.copyCode.trim() : "";
  if (copyCode.length > 40) throw new HttpError(400, "馆藏编号无效。", "INVALID_INPUT");
  const user = { id: req.user.id };

  const record = await prisma.$transaction(async (tx) => {
    const book = await tx.book.findFirst({ where: { id: bookId, isActive: true } });
    if (!book) throw new HttpError(404, "找不到这本书。", "BOOK_NOT_FOUND");
    if (book.availableStock <= 0) throw new HttpError(409, "当前没有可借副本。", "OUT_OF_STOCK");

    const copy = await tx.bookCopy.findFirst({
      where: {
        bookId,
        isActive: true,
        status: "AVAILABLE",
        ...(copyCode ? { code: copyCode } : {}),
      },
      orderBy: { code: "asc" },
    });
    if (!copy) throw new HttpError(409, copyCode ? "该副本当前不可借。" : "当前没有可借副本。", "OUT_OF_STOCK");

    const copyUpdate = await tx.bookCopy.updateMany({
      where: { id: copy.id, status: "AVAILABLE", isActive: true },
      data: { status: "BORROWED" },
    });
    if (copyUpdate.count !== 1) throw new HttpError(409, "该副本已被借出，请刷新页面。", "COPY_ALREADY_BORROWED");

    const bookUpdate = await tx.book.updateMany({
      where: { id: bookId, availableStock: { gt: 0 } },
      data: { availableStock: { decrement: 1 } },
    });
    if (bookUpdate.count !== 1) throw new HttpError(409, "当前没有可借副本。", "OUT_OF_STOCK");

    return tx.borrowRecord.create({
      data: { id: `loan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`, userId: user.id, bookCopyId: copy.id },
      include: { bookCopy: { include: { book: true } }, user: true },
    });
  });
  res.status(201).json(toRecordResponse(record));
});

// 兼容“按图书编号归还”的接口约定；前端主要使用更精确的记录编号接口。
router.post("/books/:id/return", requireAuth, async (req, res) => {
  const bookId = Number(req.params.id);
  if (!Number.isSafeInteger(bookId) || bookId <= 0) throw new HttpError(400, "图书编号必须是正整数。", "INVALID_ID");
  const user = { id: req.user.id };
  const recordId = typeof req.body?.recordId === "string" ? req.body.recordId : "";
  const copyCode = typeof req.body?.copyCode === "string" ? req.body.copyCode : "";
  const record = await prisma.borrowRecord.findFirst({
    where: {
      userId: user.id,
      status: "BORROWED",
      bookCopy: { bookId, ...(copyCode ? { code: copyCode } : {}) },
      ...(recordId ? { id: recordId } : {}),
    },
    orderBy: { borrowedAt: "asc" },
  });
  if (!record) throw new HttpError(409, "没有找到这本书对应的未归还记录。", "ACTIVE_RECORD_NOT_FOUND");
  const updated = await returnRecord(record.id, user.id);
  res.json(toRecordResponse(updated));
});

module.exports = router;
