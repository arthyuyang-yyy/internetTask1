import request from "./request.js";

export async function getBorrowings() {
  const response = await request.get("/borrow-records");
  return response.data;
}

export async function borrowBook(bookId, copyCode) {
  const response = await request.post(`/books/${encodeURIComponent(bookId)}/borrow`, { copyCode });
  return response.data;
}

export async function returnBook(recordId) {
  const response = await request.post(`/borrow-records/${encodeURIComponent(recordId)}/return`);
  return response.data;
}
