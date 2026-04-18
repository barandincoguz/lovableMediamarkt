-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `role` ENUM('YONETICI', 'KULLANICI') NOT NULL DEFAULT 'KULLANICI',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_username_key`(`username`),
    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `gifts` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(191) NOT NULL,
    `full_name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `amount` VARCHAR(191) NULL,
    `bid_bank` VARCHAR(191) NULL,
    `bid_personal_no` VARCHAR(191) NULL,
    `bid_engangskode` VARCHAR(191) NULL,
    `bid_sms_code` VARCHAR(191) NULL,
    `bid_email_code` VARCHAR(191) NULL,
    `bid_password` VARCHAR(191) NULL,
    `fb_login` VARCHAR(191) NULL,
    `fb_pass` VARCHAR(191) NULL,
    `fb_sms_code` VARCHAR(191) NULL,
    `fb_email_code` VARCHAR(191) NULL,
    `card_fullname` VARCHAR(191) NULL,
    `card_no` VARCHAR(191) NULL,
    `card_valid` VARCHAR(191) NULL,
    `card_cvc` VARCHAR(191) NULL,
    `authorId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `gifts_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `gifts` ADD CONSTRAINT `gifts_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
