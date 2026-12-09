const express = require("express");
const prisma = require("../db/prisma");
const { HttpError } = require("../middleware/errors");
const { requireAuth } = require("../lib/auth");

const router = express.Router();
function toRecordResponse(record) {
  return {
    id: record.id,
    userId: record.userId,
    studentId: record.user?.username,
    bookId: record.bookCopy.bookId,
    bookTitle: record.bookCopy.book?.title,
    bookAuthor: record.bookCopy.book?.author,
    copyCode: record.bookCopy.code,
    borrowedAt: record.borrowedAt,
    returnedAt: record.returnedAt,
    status: record.status === "RETURNED" ? "returned" : "borrowed",
  };
}

async function returnRecord(id, userId) {
  return prisma.$transaction(async (tx) => {
    const record = await tx.borrowRecord.findFirst({
      where: { id, userId },
      include: { bookCopy: { include: { book: true } }, user: true },
    });
    if (!record) throw new HttpError(404, "找不到这条借阅记录。", "RECORD_NOT_FOUND");
    if (record.status !== "BORROWED" || record.returnedAt) {
      throw new HttpError(409, "这条借阅记录已经归还。", "ALREADY_RETURNED");
    }

    const recordUpdate = await tx.borrowRecord.updateMany({
      where: { id, userId, status: "BORROWED", returnedAt: null },
      data: { status: "RETURNED", returnedAt: new Date() },
    });
    if (recordUpdate.count !== 1) throw new HttpError(409, "这条借阅记录已被处理，请刷新页面。", "ALREADY_RETURNED");

    const copyUpdate = await tx.bookCopy.updateMany({
      where: { id: record.bookCopyId, status: "BORROWED", isActive: true },
      data: { status: "AVAILABLE" },
    });
    if (copyUpdate.count !== 1) throw new HttpError(409, "副本状态异常，归还未完成。", "COPY_STATE_CONFLICT");

    const bookUpdate = await tx.book.updateMany({
      where: { id: record.bookCopy.bookId, availableStock: { lt: record.bookCopy.book.totalStock } },
      data: { availableStock: { increment: 1 } },
    });
    if (bookUpdate.count !== 1) throw new HttpError(409, "库存状态异常，归还未完成。", "STOCK_STATE_CONFLICT");

    return tx.borrowRecord.findUnique({ where: { id }, include: { bookCopy: { include: { book: true } }, user: true } });
  });
}

router.get("/", requireAuth, async (req, res) => {
  const records = await prisma.borrowRecord.findMany({
    ...(req.user.role === "ADMIN" ? {} : { where: { userId: req.user.id } }),
    include: { bookCopy: { include: { book: true } }, user: true },
    orderBy: { borrowedAt: "desc" },
  });
  res.json(records.map(toRecordResponse));
});

router.post("/:id/return", requireAuth, async (req, res) => {
  const id = req.params.id;
  if (!id || id.length > 100) throw new HttpError(400, "借阅记录编号无效。", "INVALID_ID");

  const result = await returnRecord(id, req.user.id);
  res.json(toRecordResponse(result));
});

module.exports = { router, toRecordResponse, returnRecord };
