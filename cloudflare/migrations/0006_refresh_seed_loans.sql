-- Keep user-created borrowing history. Move only the demo seed loans to the new fantasy catalog.
UPDATE "BookCopy" SET "status" = 'AVAILABLE'
WHERE "id" IN (
  SELECT r."bookCopyId" FROM "BorrowRecord" r
  JOIN "BookCopy" c ON c."id" = r."bookCopyId"
  JOIN "Book" b ON b."id" = c."bookId"
  WHERE r."id" LIKE 'seed-%' AND r."userId" = (SELECT "id" FROM "User" WHERE "username" = 'demo-reader') AND b."isActive" = 0
);
UPDATE "Book" SET "availableStock" = "totalStock"
WHERE "id" IN (
  SELECT c."bookId" FROM "BorrowRecord" r
  JOIN "BookCopy" c ON c."id" = r."bookCopyId"
  JOIN "Book" b ON b."id" = c."bookId"
  WHERE r."id" LIKE 'seed-%' AND r."userId" = (SELECT "id" FROM "User" WHERE "username" = 'demo-reader') AND b."isActive" = 0
);
DELETE FROM "BorrowRecord"
WHERE "id" LIKE 'seed-%'
  AND "userId" = (SELECT "id" FROM "User" WHERE "username" = 'demo-reader')
  AND "bookCopyId" IN (SELECT c."id" FROM "BookCopy" c JOIN "Book" b ON b."id" = c."bookId" WHERE b."isActive" = 0);

INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-001', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), c."id", 'BORROWED' FROM "BookCopy" c WHERE c."code" = 'XH-01-01';
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-002', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), c."id", 'BORROWED' FROM "BookCopy" c WHERE c."code" = 'XH-02-01';
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-003', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), c."id", 'BORROWED' FROM "BookCopy" c WHERE c."code" = 'XH-03-01';
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-004', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), c."id", 'BORROWED' FROM "BookCopy" c WHERE c."code" = 'XH-04-01';
INSERT INTO "BorrowRecord" ("id","userId","bookCopyId","status") SELECT 'seed-fantasy-005', (SELECT "id" FROM "User" WHERE "username" = 'demo-reader'), c."id", 'BORROWED' FROM "BookCopy" c WHERE c."code" = 'XH-05-01';
