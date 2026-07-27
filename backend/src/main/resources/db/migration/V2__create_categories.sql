-- =============================================
-- V2: Categories
-- =============================================

CREATE TABLE categories (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    slug            VARCHAR(120) UNIQUE NOT NULL,
    description     TEXT,
    image_url       VARCHAR(500),
    display_order   INT NOT NULL DEFAULT 0,
    status          ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_status (status),
    INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed initial categories
INSERT INTO categories (name, slug, description, display_order) VALUES
('Chatbot AI', 'chatbot-ai', 'Các chatbot AI tùy chỉnh cho nhiều mục đích', 1),
('Workflow Automation', 'workflow-automation', 'Quy trình tự động hóa với AI', 2),
('Công cụ AI', 'cong-cu-ai', 'Các công cụ AI hữu ích', 3),
('Prompt Pack', 'prompt-pack', 'Bộ sưu tập Prompt chuyên nghiệp', 4),
('Khóa học AI', 'khoa-hoc-ai', 'Khóa học về AI và ứng dụng', 5),
('Video AI', 'video-ai', 'Công cụ tạo video bằng AI', 6);
