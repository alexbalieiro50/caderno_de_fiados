/*
  Warnings:

  - You are about to alter the column `estoque` on the `produtos` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,3)` to `Integer`.

*/
-- AlterTable
ALTER TABLE "produtos" ALTER COLUMN "estoque" SET DEFAULT 0,
ALTER COLUMN "estoque" SET DATA TYPE INTEGER;
