ALTER TABLE "Book" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;
UPDATE "Book" SET "isActive" = false WHERE "isActive" = true;
