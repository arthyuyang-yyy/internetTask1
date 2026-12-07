import request from "./request.js";

export async function getBooks(filters = {}) {
  const response = await request.get("/books", { params: filters });
  return response.data;
}

export async function getBook(id) {
  const response = await request.get(`/books/${encodeURIComponent(id)}`);
  return response.data;
}

export async function addBook(input) {
  const response = await request.post("/books", input);
  return response.data;
}

export async function updateBook(id, input) {
  const response = await request.put(`/books/${encodeURIComponent(id)}`, input);
  return response.data;
}

export async function deleteBook(id) {
  await request.delete(`/books/${encodeURIComponent(id)}`);
}

export function getAvailableCount(book) {
  return book?.availableStock ?? book?.copies?.filter((copy) => copy.status === "available").length ?? 0;
}
