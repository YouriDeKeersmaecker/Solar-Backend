/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `explorers` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `planets` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `resources` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `stars` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `systems` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `idx_explorer_name_unique` ON `explorers`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `idx_planet_name_unique` ON `planets`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `idx_resource_name_unique` ON `resources`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `idx_star_name_unique` ON `stars`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `idx_system_name_unique` ON `systems`(`name`);
