// 库存和借阅状态由服务器数据库提供，不再在浏览器中保存副本数据。
export function getBorrowedCount(book) {
  return book?.copies?.filter((copy) => copy.status === "borrowed").length || 0;
}
