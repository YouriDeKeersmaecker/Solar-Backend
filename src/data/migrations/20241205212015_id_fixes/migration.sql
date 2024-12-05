/*
  Warnings:

  - The primary key for the `explorers` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `explorerId` on the `explorers` table. All the data in the column will be lost.
  - You are about to drop the column `systemId` on the `explorers` table. All the data in the column will be lost.
  - The primary key for the `planets` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `planetId` on the `planets` table. All the data in the column will be lost.
  - You are about to drop the column `systemId` on the `planets` table. All the data in the column will be lost.
  - The primary key for the `resources` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `resourceId` on the `resources` table. All the data in the column will be lost.
  - The primary key for the `stars` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `starId` on the `stars` table. All the data in the column will be lost.
  - You are about to drop the column `systemId` on the `stars` table. All the data in the column will be lost.
  - The primary key for the `systems` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `systemId` on the `systems` table. All the data in the column will be lost.
  - Added the required column `id` to the `explorers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `system_id` to the `explorers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `planets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `system_id` to the `planets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `resources` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `stars` table without a default value. This is not possible if the table is not empty.
  - Added the required column `system_id` to the `stars` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `systems` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `_planettoresource` DROP FOREIGN KEY `_PlanetToResource_A_fkey`;

-- DropForeignKey
ALTER TABLE `_planettoresource` DROP FOREIGN KEY `_PlanetToResource_B_fkey`;

-- DropForeignKey
ALTER TABLE `explorers` DROP FOREIGN KEY `fk_explorer_system`;

-- DropForeignKey
ALTER TABLE `planets` DROP FOREIGN KEY `fk_planet_system`;

-- DropForeignKey
ALTER TABLE `stars` DROP FOREIGN KEY `fk_star_system`;

-- AlterTable
ALTER TABLE `explorers` DROP PRIMARY KEY,
    DROP COLUMN `explorerId`,
    DROP COLUMN `systemId`,
    ADD COLUMN `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    ADD COLUMN `system_id` INTEGER UNSIGNED NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `planets` DROP PRIMARY KEY,
    DROP COLUMN `planetId`,
    DROP COLUMN `systemId`,
    ADD COLUMN `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    ADD COLUMN `system_id` INTEGER UNSIGNED NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `resources` DROP PRIMARY KEY,
    DROP COLUMN `resourceId`,
    ADD COLUMN `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `stars` DROP PRIMARY KEY,
    DROP COLUMN `starId`,
    DROP COLUMN `systemId`,
    ADD COLUMN `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    ADD COLUMN `system_id` INTEGER UNSIGNED NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `systems` DROP PRIMARY KEY,
    DROP COLUMN `systemId`,
    ADD COLUMN `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`id`);

-- AddForeignKey
ALTER TABLE `explorers` ADD CONSTRAINT `fk_explorer_system` FOREIGN KEY (`system_id`) REFERENCES `systems`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `stars` ADD CONSTRAINT `fk_star_system` FOREIGN KEY (`system_id`) REFERENCES `systems`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `planets` ADD CONSTRAINT `fk_planet_system` FOREIGN KEY (`system_id`) REFERENCES `systems`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `_PlanetToResource` ADD CONSTRAINT `_PlanetToResource_A_fkey` FOREIGN KEY (`A`) REFERENCES `planets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PlanetToResource` ADD CONSTRAINT `_PlanetToResource_B_fkey` FOREIGN KEY (`B`) REFERENCES `resources`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
