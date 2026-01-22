-- AlterTable
ALTER TABLE `Snippet` MODIFY `category` VARCHAR(191) NULL,
    MODIFY `isFavourite` BOOLEAN NULL DEFAULT false;
