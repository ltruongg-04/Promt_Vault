-- =============================================
-- V4: Products, Product Media, Product Resources, Product Tags
-- =============================================

CREATE TABLE products (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id         BIGINT,
    created_by          BIGINT,
    name                VARCHAR(255) NOT NULL,
    slug                VARCHAR(280) UNIQUE NOT NULL,
    short_description   VARCHAR(500),
    description         TEXT,
    product_type        ENUM('CHATBOT','WORKFLOW','APP','AI_TOOL','PROMPT_PACK','COURSE','OTHER') NOT NULL,
    access_type         ENUM('FREE','ONE_TIME_PURCHASE','SUBSCRIPTION') NOT NULL DEFAULT 'ONE_TIME_PURCHASE',
    price               DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    sale_price          DECIMAL(12,2),
    thumbnail_url       VARCHAR(500),
    demo_video_url      VARCHAR(500),
    version             VARCHAR(20),
    status              ENUM('DRAFT','PENDING','PUBLISHED','HIDDEN','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    view_count          INT NOT NULL DEFAULT 0,
    sold_count          INT NOT NULL DEFAULT 0,
    rating              DECIMAL(2,1) NOT NULL DEFAULT 0.0,
    review_count        INT NOT NULL DEFAULT 0,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    CONSTRAINT fk_product_creator FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_slug (slug),
    INDEX idx_status (status),
    INDEX idx_product_type (product_type),
    INDEX idx_access_type (access_type),
    INDEX idx_category_id (category_id),
    INDEX idx_created_at (created_at),
    INDEX idx_sold_count (sold_count),
    INDEX idx_rating (rating),
    FULLTEXT idx_search (name, short_description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_media (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id      BIGINT NOT NULL,
    media_type      ENUM('IMAGE','VIDEO','DOCUMENT','DOWNLOAD_FILE') NOT NULL,
    media_url       VARCHAR(500) NOT NULL,
    display_order   INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_media_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_resources (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id          BIGINT NOT NULL,
    resource_name       VARCHAR(255) NOT NULL,
    resource_type       ENUM('CHATBOT_LINK','WORKFLOW_FILE','DOCUMENT','VIDEO_GUIDE','SOURCE_FILE','OTHER') NOT NULL,
    resource_url        VARCHAR(500) NOT NULL,
    is_downloadable     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_resource_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_tags (
    product_id      BIGINT NOT NULL,
    tag_id          BIGINT NOT NULL,
    PRIMARY KEY (product_id, tag_id),
    CONSTRAINT fk_pt_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    CONSTRAINT fk_pt_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
