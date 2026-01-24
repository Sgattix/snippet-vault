-- AlterTable
ALTER TABLE `Snippet` ADD COLUMN `folder` VARCHAR(191) NULL DEFAULT 'Uncategorized';

-- CreateIndex
CREATE INDEX `Snippet_folder_idx` ON `Snippet`(`folder`);

-- RenameIndex
ALTER TABLE `Snippet` RENAME INDEX `Snippet_authorid_fkey` TO `Snippet_authorid_idx`;
