CREATE TABLE "User" (
  "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  "username" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Book" (
  "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  "title" TEXT NOT NULL,
  "author" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT '未分类',
  "color" TEXT NOT NULL DEFAULT 'sand',
  "mark" TEXT NOT NULL DEFAULT 'CLASS LIBRARY',
  "summary" TEXT NOT NULL DEFAULT '',
  "description" TEXT NOT NULL DEFAULT '',
  "cover" TEXT,
  "totalStock" INTEGER NOT NULL DEFAULT 0,
  "availableStock" INTEGER NOT NULL DEFAULT 0,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "BookCopy" (
  "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  "code" TEXT NOT NULL,
  "location" TEXT NOT NULL DEFAULT '书架',
  "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "bookId" INTEGER NOT NULL,
  CONSTRAINT "BookCopy_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "BorrowRecord" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" INTEGER NOT NULL,
  "bookCopyId" INTEGER NOT NULL,
  "borrowedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "returnedAt" DATETIME,
  "status" TEXT NOT NULL DEFAULT 'BORROWED',
  CONSTRAINT "BorrowRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "BorrowRecord_bookCopyId_fkey" FOREIGN KEY ("bookCopyId") REFERENCES "BookCopy" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE INDEX "Book_title_idx" ON "Book"("title");
CREATE INDEX "Book_category_idx" ON "Book"("category");
CREATE UNIQUE INDEX "BookCopy_code_key" ON "BookCopy"("code");
CREATE INDEX "BookCopy_bookId_isActive_status_idx" ON "BookCopy"("bookId", "isActive", "status");
CREATE INDEX "BorrowRecord_userId_status_borrowedAt_idx" ON "BorrowRecord"("userId", "status", "borrowedAt");
CREATE INDEX "BorrowRecord_bookCopyId_status_idx" ON "BorrowRecord"("bookCopyId", "status");

INSERT INTO "User" ("username") VALUES ('demo-reader');
