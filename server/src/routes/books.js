const express = require("express");
const prisma = require("../db/prisma");
const { HttpError } = require("../middleware/errors");
const { requireAuth, requireAdmin } = require("../lib/auth");

const router = express.Router();
const bookInclude = {
  copies: {
    where: { isActive: true },
    orderBy: { code: "asc" },
  },
};

function readBookId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new HttpError(400, "图书编号必须是正整数。", "INVALID_ID");
  return id;
}

function bookInput(body, { partial = false } = {}) {
  const input = {};
  const textFields = ["title", "author", "category", "color", "mark", "summary", "description", "cover", "location"];
  for (const field of textFields) {
    if (body[field] === undefined && partial) continue;
    if (body[field] === undefined && ["title", "author"].includes(field)) {
      throw new HttpError(400, `${field === "title" ? "书名" : "作者"}不能为空。`, "INVALID_INPUT");
    }
    if (body[field] === undefined) continue;
    if (field === "cover" && body[field] === null) {
      input.cover = null;
      continue;
    }
    if (typeof body[field] !== "string") throw new HttpError(400, `${field}必须是文本。`, "INVALID_INPUT");
    const value = body[field].trim();
    if (["title", "author"].includes(field) && !value) {
      throw new HttpError(400, `${field === "title" ? "书名" : "作者"}不能为空。`, "INVALID_INPUT");
    }
    const limits = { title: 100, author: 100, category: 40, color: 30, mark: 80, summary: 200, description: 1000, cover: 500, location: 80 };
    if (value.length > limits[field]) throw new HttpError(400, `${field}长度不能超过 ${limits[field]} 个字符。`, "INVALID_INPUT");
    if (field !== "location") input[field] = value;
    else input.location = value;
  }

  if (body.stock !== undefined) {
    if (!Number.isInteger(body.stock) || body.stock < 0 || body.stock > 999) {
      throw new HttpError(400, "库存必须是 0 到 999 之间的整数。", "INVALID_STOCK");
    }
    input.stock = body.stock;
  } else if (!partial) {
    throw new HttpError(400, "请填写库存数量。", "INVALID_STOCK");
  }

  if (!partial) {
    input.category ||= "未分类";
    input.color ||= "sand";
    input.mark ||= "CLASS LIBRARY";
    input.summary ||= "";
    input.description ||= input.summary;
    input.location ||= "待分配";
  }
  return input;
}

function toBookResponse(book) {
  return {
    ...book,
    copies: book.copies.map((copy) => ({
      code: copy.code,
      location: copy.location,
      status: copy.status === "BORROWED" ? "borrowed" : "available",
    })),
  };
}

function createCopyCode(bookId, copyNumber) {
  return `BK-${String(bookId).padStart(3, "0")}-${String(copyNumber).padStart(2, "0")}`;
}

async function addCopies(tx, bookId, startNumber, count, location) {
  for (let index = 0; index < count; index += 1) {
    const number = startNumber + index;
    await tx.bookCopy.create({
      data: { code: createCopyCode(bookId, number), location, bookId },
    });
  }
}

router.get("/", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  if (search.length > 100 || category.length > 40) throw new HttpError(400, "搜索条件过长。", "INVALID_QUERY");

  const books = await prisma.book.findMany({
    where: {
      isActive: true,
      ...(category && category !== "全部" ? { category } : {}),
      ...(search
        ? { OR: [{ title: { contains: search } }, { author: { contains: search } }, { category: { contains: search } }] }
        : {}),
    },
    include: bookInclude,
    orderBy: { id: "asc" },
  });
  res.json(books.map(toBookResponse));
});

router.get("/:id", async (req, res) => {
  const book = await prisma.book.findFirst({ where: { id: readBookId(req.params.id), isActive: true }, include: bookInclude });
  if (!book) throw new HttpError(404, "找不到这本书。", "BOOK_NOT_FOUND");
  res.json(toBookResponse(book));
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  const input = bookInput(req.body);
  const book = await prisma.$transaction(async (tx) => {
    const created = await tx.book.create({
      data: {
        title: input.title,
        author: input.author,
        category: input.category,
        color: input.color,
        mark: input.mark,
        summary: input.summary,
        description: input.description,
        cover: input.cover,
        totalStock: input.stock,
        availableStock: input.stock,
      },
    });
    await addCopies(tx, created.id, 1, input.stock, input.location);
    return tx.book.findUnique({ where: { id: created.id }, include: bookInclude });
  });
  res.status(201).json(toBookResponse(book));
});

router.put("/:id", requireAuth, requireAdmin, async (req, res) => {
  const id = readBookId(req.params.id);
  const input = bookInput(req.body);
  const updated = await prisma.$transaction(async (tx) => {
    const current = await tx.book.findUnique({ where: { id }, include: { copies: { orderBy: { code: "desc" } } } });
    if (!current || !current.isActive) throw new HttpError(404, "找不到要修改的图书。", "BOOK_NOT_FOUND");
    const activeCopies = current.copies.filter((copy) => copy.isActive);
    const borrowedCount = activeCopies.filter((copy) => copy.status === "BORROWED").length;
    if (input.stock < borrowedCount) {
      throw new HttpError(409, `库存不能少于当前借出数量（${borrowedCount}）。`, "STOCK_BELOW_BORROWED");
    }

    const stockDifference = input.stock - current.totalStock;
    if (stockDifference < 0) {
      const removable = activeCopies.filter((copy) => copy.status === "AVAILABLE").slice(0, -stockDifference);
      if (removable.length !== -stockDifference) throw new HttpError(409, "可用副本数量不足，无法减少库存。", "STOCK_CONFLICT");
      await tx.bookCopy.updateMany({ where: { id: { in: removable.map((copy) => copy.id) } }, data: { isActive: false } });
    } else if (stockDifference > 0) {
      const maximumCopy = current.copies.reduce((maximum, copy) => {
        const number = Number(copy.code.split("-").at(-1)) || 0;
        return Math.max(maximum, number);
      }, 0);
      await addCopies(tx, id, maximumCopy + 1, stockDifference, input.location);
    }

    const data = {
      title: input.title,
      author: input.author,
      category: input.category || "未分类",
      totalStock: input.stock,
      availableStock: current.availableStock + stockDifference,
    };
    for (const field of ["color", "mark", "summary", "description", "cover"]) {
      if (input[field] !== undefined) data[field] = input[field];
    }
    await tx.book.update({ where: { id }, data });
    if (input.location !== undefined) {
      await tx.bookCopy.updateMany({ where: { bookId: id, isActive: true }, data: { location: input.location || "待分配" } });
    }
    return tx.book.findUnique({ where: { id }, include: bookInclude });
  });
  res.json(toBookResponse(updated));
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  const id = readBookId(req.params.id);
  const book = await prisma.book.findUnique({ where: { id } });
  if (!book || !book.isActive) throw new HttpError(404, "找不到要删除的图书。", "BOOK_NOT_FOUND");
  const historyCount = await prisma.borrowRecord.count({ where: { bookCopy: { bookId: id } } });
  if (historyCount > 0) throw new HttpError(409, "这本书已有借阅历史，不能删除，以免影响记录。", "BOOK_HAS_HISTORY");
  await prisma.book.delete({ where: { id } });
  res.status(204).end();
});

module.exports = router;
