import { books, loans, borrowCopy, returnCopy, saveLibrary } from "../data/books.js";

let loanSequence = 0;

export async function getBorrowings() {
  return loans;
}

export async function borrowBook(bookId, copyCode) {
  const book = books.find((item) => item.id === Number(bookId));
  if (!book) throw new Error("找不到这本书。");
  const copy = copyCode
    ? book.copies.find((item) => item.code === copyCode)
    : book.copies.find((item) => item.status === "available");
  if (copy && copy.status !== "available") throw new Error("该副本当前不可借。");
  if (!copy || !borrowCopy(book, copy.code)) throw new Error("当前没有可借副本。");
  saveLibrary();
  return loans[0];
}

export async function returnBook(borrowingId) {
  const loan = loans.find((item) => item.id === borrowingId);
  if (!loan || loan.returnedAt) throw new Error("这条借阅记录已归还或不存在。");
  const book = books.find((item) => item.id === loan.bookId);
  if (!book || !returnCopy(book, loan.copyCode)) throw new Error("副本状态异常，归还未完成。");
  saveLibrary();
  return loan;
}
