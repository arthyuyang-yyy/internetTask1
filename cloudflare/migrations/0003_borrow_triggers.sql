CREATE TRIGGER "BorrowRecord_before_insert"
BEFORE INSERT ON "BorrowRecord"
WHEN NEW."status" = 'BORROWED'
BEGIN
  SELECT CASE
    WHEN COALESCE((SELECT "availableStock" FROM "Book" b JOIN "BookCopy" c ON c."bookId" = b."id" WHERE c."id" = NEW."bookCopyId"), 0) <= 0
    THEN RAISE(ABORT, 'OUT_OF_STOCK')
  END;
  SELECT CASE
    WHEN COALESCE((SELECT "status" = 'AVAILABLE' AND "isActive" = 1 FROM "BookCopy" WHERE "id" = NEW."bookCopyId"), 0) = 0
    THEN RAISE(ABORT, 'COPY_NOT_AVAILABLE')
  END;
END;

CREATE TRIGGER "BorrowRecord_after_insert"
AFTER INSERT ON "BorrowRecord"
WHEN NEW."status" = 'BORROWED'
BEGIN
  UPDATE "BookCopy" SET "status" = 'BORROWED' WHERE "id" = NEW."bookCopyId";
  UPDATE "Book" SET "availableStock" = "availableStock" - 1
    WHERE "id" = (SELECT "bookId" FROM "BookCopy" WHERE "id" = NEW."bookCopyId");
END;

CREATE TRIGGER "BorrowRecord_before_return"
BEFORE UPDATE OF "status" ON "BorrowRecord"
WHEN OLD."status" = 'BORROWED' AND NEW."status" = 'RETURNED'
BEGIN
  SELECT CASE
    WHEN COALESCE((SELECT "status" = 'BORROWED' AND "isActive" = 1 FROM "BookCopy" WHERE "id" = OLD."bookCopyId"), 0) = 0
    THEN RAISE(ABORT, 'COPY_STATE_CONFLICT')
  END;
  SELECT CASE
    WHEN COALESCE((SELECT b."availableStock" < b."totalStock" FROM "Book" b JOIN "BookCopy" c ON c."bookId" = b."id" WHERE c."id" = OLD."bookCopyId"), 0) = 0
    THEN RAISE(ABORT, 'STOCK_STATE_CONFLICT')
  END;
END;

CREATE TRIGGER "BorrowRecord_after_return"
AFTER UPDATE OF "status" ON "BorrowRecord"
WHEN OLD."status" = 'BORROWED' AND NEW."status" = 'RETURNED'
BEGIN
  UPDATE "BookCopy" SET "status" = 'AVAILABLE' WHERE "id" = NEW."bookCopyId";
  UPDATE "Book" SET "availableStock" = "availableStock" + 1
    WHERE "id" = (SELECT "bookId" FROM "BookCopy" WHERE "id" = NEW."bookCopyId");
END;

CREATE TRIGGER "BookCopy_before_deactivate"
BEFORE UPDATE OF "isActive" ON "BookCopy"
WHEN OLD."isActive" = 1 AND NEW."isActive" = 0 AND OLD."status" <> 'AVAILABLE'
BEGIN
  SELECT RAISE(ABORT, 'COPY_STATE_CONFLICT');
END;
