-- =============================================
-- V5: Prompts, Prompt Tags
-- =============================================

CREATE TABLE prompts (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id         BIGINT,
    title               VARCHAR(255) NOT NULL,
    slug                VARCHAR(280) UNIQUE NOT NULL,
    description         TEXT,
    prompt_content      TEXT NOT NULL,
    negative_prompt     TEXT,
    tool_name           VARCHAR(100),
    prompt_type         ENUM('TEXT_TO_IMAGE','TEXT_TO_VIDEO','IMAGE_TO_VIDEO','TEXT_TO_TEXT','OTHER') NOT NULL,
    thumbnail_url       VARCHAR(500),
    status              ENUM('DRAFT','PUBLISHED','HIDDEN') NOT NULL DEFAULT 'DRAFT',
    view_count          INT NOT NULL DEFAULT 0,
    copy_count          INT NOT NULL DEFAULT 0,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_prompt_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_status (status),
    INDEX idx_prompt_type (prompt_type),
    INDEX idx_copy_count (copy_count),
    FULLTEXT idx_search (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE prompt_tags (
    prompt_id       BIGINT NOT NULL,
    tag_id          BIGINT NOT NULL,
    PRIMARY KEY (prompt_id, tag_id),
    CONSTRAINT fk_prtag_prompt FOREIGN KEY (prompt_id) REFERENCES prompts(id) ON DELETE CASCADE,
    CONSTRAINT fk_prtag_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
