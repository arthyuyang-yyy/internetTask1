import { books, loans, getAvailableCount, saveLibrary } from "../data/books.js";

export async function getBooks() {
  return books;
}

export async function getBook(id) {
  return books.find((book) => book.id === Number(id)) || null;
}

function validateBook(input) {
  if (typeof input.title !== "string" || !input.title.trim()) throw new Error("书名不能为空。");
  if (typeof input.author !== "string" || !input.author.trim()) throw new Error("作者不能为空。");
  if (typeof input.stock !== "number" || !Number.isInteger(input.stock) || input.stock < 0) {
    throw new Error("库存必须是非负整数。");
  }
}

function makeCopy(bookId, copyNumber, location) {
  return {
    code: `BK-${String(bookId).padStart(3, "0")}-${String(copyNumber).padStart(2, "0")}`,
    location: location || "待分配",
    status: "available",
  };
}

export async function addBook(input) {
  validateBook(input);
  const id = Math.max(0, ...books.map((book) => book.id)) + 1;
  const book = {
    id,
    title: input.title.trim(),
    author: input.author.trim(),
    category: (typeof input.category === "string" ? input.category.trim() : "") || "未分类",
    color: input.color || "sand",
    mark: input.mark?.trim() || "CLASS LIBRARY",
    summary: input.summary?.trim() || "",
    description: input.description?.trim() || input.summary?.trim() || "",
    copies: Array.from({ length: Number(input.stock) }, (_, index) =>
      makeCopy(id, index + 1, input.location?.trim()),
    ),
  };
  books.push(book);
  saveLibrary();
  return book;
}

export async function updateBook(id, input) {
  validateBook(input);
  const book = books.find((item) => item.id === Number(id));
  if (!book) throw new Error("找不到要修改的图书。");

  const borrowedCopies = book.copies.filter((copy) => copy.status === "borrowed");
  const stock = Number(input.stock);
  if (stock < borrowedCopies.length) {
    throw new Error(`库存不能少于当前借出数量（${borrowedCopies.length}）。`);
  }

  book.title = input.title.trim();
  book.author = input.author.trim();
  book.category = (typeof input.category === "string" ? input.category.trim() : "") || "未分类";
  book.summary = input.summary?.trim() || "";
  book.description = input.description?.trim() || book.summary;
  book.mark = input.mark?.trim() || book.mark;

  const availableCopies = book.copies.filter((copy) => copy.status === "available");
  const wantedAvailable = stock - borrowedCopies.length;
  if (wantedAvailable < availableCopies.length) {
    const removeCount = availableCopies.length - wantedAvailable;
    const removableCodes = new Set(availableCopies.slice(-removeCount).map((copy) => copy.code));
    book.copies = book.copies.filter((copy) => !removableCodes.has(copy.code));
  } else {
    const historicalCodes = loans
      .filter((loan) => loan.bookId === book.id)
      .map((loan) => Number(loan.copyCode.split("-").at(-1)) || 0);
    const existingNumbers = [
      ...book.copies.map((copy) => Number(copy.code.split("-").at(-1)) || 0),
      ...historicalCodes,
    ];
    let nextNumber = Math.max(0, ...existingNumbers) + 1;
    while (book.copies.filter((copy) => copy.status === "available").length < wantedAvailable) {
      book.copies.push(makeCopy(book.id, nextNumber++, input.location?.trim()));
    }
  }
  saveLibrary();
  return book;
}

export async function deleteBook(id) {
  const index = books.findIndex((book) => book.id === Number(id));
  if (index < 0) throw new Error("找不到要删除的图书。");
  if (loans.some((loan) => loan.bookId === Number(id))) {
    throw new Error("这本书已有借阅历史，暂时不能删除，以免影响记录。");
  }
  if (books[index].copies.some((copy) => copy.status === "borrowed")) {
    throw new Error("这本书仍有副本借出，请全部归还后再删除。");
  }
  books.splice(index, 1);
  saveLibrary();
}

export { getAvailableCount };
