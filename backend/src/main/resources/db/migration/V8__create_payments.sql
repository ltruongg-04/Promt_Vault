-- =============================================
-- V8: Payments
-- =============================================

CREATE TABLE payments (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id            BIGINT NOT NULL,
    payment_method      ENUM('VNPAY','BANK_TRANSFER','MOMO','FREE') NOT NULL,
    transaction_code    VARCHAR(100),
    idempotent_key      VARCHAR(100) UNIQUE,
    amount              DECIMAL(12,2) NOT NULL,
    payment_status      ENUM('PENDING','SUCCESS','FAILED','CANCELLED','REFUNDED') NOT NULL DEFAULT 'PENDING',
    payment_date        TIMESTAMP,
    payment_content     VARCHAR(255),
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id) REFERENCES orders(id),
    INDEX idx_order_id (order_id),
    INDEX idx_transaction_code (transaction_code),
    INDEX idx_idempotent_key (idempotent_key),
    INDEX idx_payment_status (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
