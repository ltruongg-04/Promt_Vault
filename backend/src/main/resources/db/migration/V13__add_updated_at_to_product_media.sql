-- =============================================
-- V13: Add updated_at column to product_media
-- Required because ProductMedia now extends BaseEntity for consistency
-- =============================================

ALTER TABLE product_media
    ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
