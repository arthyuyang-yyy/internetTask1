-- 仅迁移 demo-reader 的旧种子借阅，保留学生产生的真实记录。
UPDATE "BookCopy" SET "status" = 'AVAILABLE'
WHERE "id" IN (
  SELECT r."bookCopyId" FROM "BorrowRecord" r
  JOIN "BookCopy" c ON c."id" = r."bookCopyId"
  JOIN "Book" b ON b."id" = c."bookId"
  WHERE r."id" LIKE 'seed-%' AND r."userId" = (SELECT "id" FROM "User" WHERE "username" = 'demo-reader') AND b."isActive" = false
);
UPDATE "Book" SET "availableStock" = "totalStock"
WHERE "id" IN (
  SELECT c."bookId" FROM "BorrowRecord" r
  JOIN "BookCopy" c ON c."id" = r."bookCopyId"
  JOIN "Book" b ON b."id" = c."bookId"
  WHERE r."id" LIKE 'seed-%' AND r."userId" = (SELECT "id" FROM "User" WHERE "username" = 'demo-reader') AND b."isActive" = false
);
DELETE FROM "BorrowRecord"
WHERE "id" LIKE 'seed-%'
  AND "userId" = (SELECT "id" FROM "User" WHERE "username" = 'demo-reader')
  AND "bookCopyId" IN (SELECT c."id" FROM "BookCopy" c JOIN "Book" b ON b."id" = c."bookId" WHERE b."isActive" = false);

UPDATE "BookCopy" SET "status" = 'BORROWED' WHERE "code" IN ('BK-005-01','BK-006-01','BK-007-01','BK-008-01','BK-009-01');
UPDATE "Book" SET "availableStock" = "availableStock" - 1 WHERE "id" BETWEEN 5 AND 9;
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-001', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), "id", 'BORROWED' FROM "BookCopy" WHERE "code" = 'BK-005-01';
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-002', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), "id", 'BORROWED' FROM "BookCopy" WHERE "code" = 'BK-006-01';
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-003', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), "id", 'BORROWED' FROM "BookCopy" WHERE "code" = 'BK-007-01';
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-004', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), "id", 'BORROWED' FROM "BookCopy" WHERE "code" = 'BK-008-01';
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-005', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), "id", 'BORROWED' FROM "BookCopy" WHERE "code" = 'BK-009-01';
