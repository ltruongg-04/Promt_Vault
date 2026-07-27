-- =============================================
-- V3: Tags
-- =============================================

CREATE TABLE tags (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(50) UNIQUE NOT NULL,
    slug            VARCHAR(60) UNIQUE NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed initial tags
INSERT INTO tags (name, slug) VALUES
('ChatGPT', 'chatgpt'),
('Midjourney', 'midjourney'),
('Runway', 'runway'),
('Sora', 'sora'),
('Stable Diffusion', 'stable-diffusion'),
('ComfyUI', 'comfyui'),
('n8n', 'n8n'),
('Make.com', 'make-com'),
('Pika', 'pika'),
('Claude', 'claude'),
('Gemini', 'gemini'),
('DALL-E', 'dall-e');
