-- CreateTable
CREATE TABLE `explorers` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `height` INTEGER UNSIGNED NOT NULL,
    `weight` INTEGER UNSIGNED NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `roles` JSON NOT NULL,
    `system_id` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `idx_explorer_name_unique`(`name`),
    UNIQUE INDEX `idx_explorer_email_unique`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `systems` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,

    UNIQUE INDEX `idx_system_name_unique`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stars` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `class` VARCHAR(255) NOT NULL,
    `system_id` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `idx_star_name_unique`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `planets` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `livable` BOOLEAN NOT NULL,
    `oxygenLevels` TINYINT UNSIGNED NOT NULL,
    `system_id` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `idx_planet_name_unique`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `resources` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `hazardous` BOOLEAN NOT NULL,
    `type` VARCHAR(255) NOT NULL,

    UNIQUE INDEX `idx_resource_name_unique`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_PlanetToResource` (
    `A` INTEGER UNSIGNED NOT NULL,
    `B` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `_PlanetToResource_AB_unique`(`A`, `B`),
    INDEX `_PlanetToResource_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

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
