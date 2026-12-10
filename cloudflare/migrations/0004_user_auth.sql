ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT NOT NULL DEFAULT '';
ALTER TABLE "User" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'STUDENT';
UPDATE "User" SET "passwordHash" = 'pbkdf2$210000$ZMKKPlAyuuMJKngwQFi_tw$seEBd3UW0tIgMiQDLpLd9xUhAj9Gn-qOVKuHg8o8kE4' WHERE "username" = 'demo-reader';
