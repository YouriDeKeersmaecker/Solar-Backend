/*
  Warnings:

  - You are about to drop the column `galaxy` on the `systems` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `systems` DROP COLUMN `galaxy`,
    ADD COLUMN `name` VARCHAR(255) NOT NULL DEFAULT 'Unnamed System';
