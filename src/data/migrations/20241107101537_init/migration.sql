-- CreateTable
CREATE TABLE `explorers` (
    `explorerId` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `height` INTEGER UNSIGNED NOT NULL,
    `weight` INTEGER UNSIGNED NOT NULL,
    `systemId` INTEGER UNSIGNED NOT NULL,

    PRIMARY KEY (`explorerId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `systems` (
    `systemId` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`systemId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stars` (
    `starId` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `class` VARCHAR(255) NOT NULL,
    `systemId` INTEGER UNSIGNED NOT NULL,

    PRIMARY KEY (`starId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `planets` (
    `planetId` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `livable` BOOLEAN NOT NULL,
    `oxygenLevels` TINYINT UNSIGNED NOT NULL,
    `systemId` INTEGER UNSIGNED NOT NULL,

    PRIMARY KEY (`planetId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `resources` (
    `resourceId` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `hazardous` BOOLEAN NOT NULL,
    `type` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`resourceId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_PlanetToResource` (
    `A` INTEGER UNSIGNED NOT NULL,
    `B` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `_PlanetToResource_AB_unique`(`A`, `B`),
    INDEX `_PlanetToResource_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `explorers` ADD CONSTRAINT `fk_explorer_system` FOREIGN KEY (`systemId`) REFERENCES `systems`(`systemId`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `stars` ADD CONSTRAINT `fk_star_system` FOREIGN KEY (`systemId`) REFERENCES `systems`(`systemId`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `planets` ADD CONSTRAINT `fk_planet_system` FOREIGN KEY (`systemId`) REFERENCES `systems`(`systemId`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `_PlanetToResource` ADD CONSTRAINT `_PlanetToResource_A_fkey` FOREIGN KEY (`A`) REFERENCES `planets`(`planetId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PlanetToResource` ADD CONSTRAINT `_PlanetToResource_B_fkey` FOREIGN KEY (`B`) REFERENCES `resources`(`resourceId`) ON DELETE CASCADE ON UPDATE CASCADE;
