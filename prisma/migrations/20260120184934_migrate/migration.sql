/*
  Warnings:

  - The primary key for the `Snippet` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- DropForeignKey
ALTER TABLE `SnippetTag` DROP FOREIGN KEY `SnippetTag_snippetId_fkey`;

-- DropForeignKey
ALTER TABLE `SnippetTag` DROP FOREIGN KEY `SnippetTag_tagId_fkey`;

-- DropIndex
DROP INDEX `SnippetTag_tagId_fkey` ON `SnippetTag`;

-- AlterTable
ALTER TABLE `Snippet` DROP PRIMARY KEY,
    MODIFY `id` VARCHAR(191) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `SnippetTag` MODIFY `snippetId` VARCHAR(191) NOT NULL;

-- AddForeignKey
ALTER TABLE `SnippetTag` ADD CONSTRAINT `SnippetTag_snippetId_fkey` FOREIGN KEY (`snippetId`) REFERENCES `Snippet`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SnippetTag` ADD CONSTRAINT `SnippetTag_tagId_fkey` FOREIGN KEY (`tagId`) REFERENCES `Tag`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
