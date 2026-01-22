-- DropForeignKey
ALTER TABLE `Snippet` DROP FOREIGN KEY `Snippet_authorid_fkey`;

-- DropIndex
DROP INDEX `Snippet_authorid_fkey` ON `Snippet`;

-- AlterTable
ALTER TABLE `Snippet` ADD COLUMN `clientVersion` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `conflictData` TEXT NULL,
    ADD COLUMN `lastModifiedBy` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `syncStatus` VARCHAR(191) NOT NULL DEFAULT 'synced';

-- AlterTable
ALTER TABLE `User` ADD COLUMN `exportedAt` DATETIME(3) NULL,
    ADD COLUMN `lastSyncedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateTable
CREATE TABLE `SnippetVersion` (
    `id` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `snippetId` VARCHAR(191) NOT NULL,
    `code` TEXT NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `changedBy` INTEGER NOT NULL,
    `changeNote` VARCHAR(191) NULL,
    `versionNumber` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SnippetShare` (
    `id` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `snippetId` VARCHAR(191) NOT NULL,
    `sharedBy` INTEGER NOT NULL,
    `shareToken` VARCHAR(191) NOT NULL,
    `isPublic` BOOLEAN NOT NULL DEFAULT false,
    `expiresAt` DATETIME(3) NULL,
    `accessLevel` VARCHAR(191) NOT NULL DEFAULT 'read',

    UNIQUE INDEX `SnippetShare_shareToken_key`(`shareToken`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Snippet` ADD CONSTRAINT `Snippet_authorid_fkey` FOREIGN KEY (`authorid`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SnippetVersion` ADD CONSTRAINT `SnippetVersion_snippetId_fkey` FOREIGN KEY (`snippetId`) REFERENCES `Snippet`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SnippetVersion` ADD CONSTRAINT `SnippetVersion_changedBy_fkey` FOREIGN KEY (`changedBy`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SnippetShare` ADD CONSTRAINT `SnippetShare_snippetId_fkey` FOREIGN KEY (`snippetId`) REFERENCES `Snippet`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SnippetShare` ADD CONSTRAINT `SnippetShare_sharedBy_fkey` FOREIGN KEY (`sharedBy`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
