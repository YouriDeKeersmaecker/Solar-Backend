-- DropForeignKey
ALTER TABLE `explorers` DROP FOREIGN KEY `fk_explorer_system`;

-- DropForeignKey
ALTER TABLE `planets` DROP FOREIGN KEY `fk_planet_system`;

-- DropForeignKey
ALTER TABLE `stars` DROP FOREIGN KEY `fk_star_system`;

-- AddForeignKey
ALTER TABLE `explorers` ADD CONSTRAINT `fk_explorer_system` FOREIGN KEY (`systemId`) REFERENCES `systems`(`systemId`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `stars` ADD CONSTRAINT `fk_star_system` FOREIGN KEY (`systemId`) REFERENCES `systems`(`systemId`) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `planets` ADD CONSTRAINT `fk_planet_system` FOREIGN KEY (`systemId`) REFERENCES `systems`(`systemId`) ON DELETE NO ACTION ON UPDATE NO ACTION;
