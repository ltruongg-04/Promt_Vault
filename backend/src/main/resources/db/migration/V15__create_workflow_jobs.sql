-- Workflow jobs table for tracking ComfyUI workflow executions
CREATE TABLE workflow_jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NULL,
    template_name VARCHAR(100) NOT NULL,
    status ENUM('QUEUED','RUNNING','COMPLETED','FAILED','CANCELLED') NOT NULL DEFAULT 'QUEUED',
    comfyui_prompt_id VARCHAR(100) NULL,
    input_data JSON NULL COMMENT 'Input metadata: file paths, parameters',
    output_video_url VARCHAR(500) NULL,
    output_thumbnail_url VARCHAR(500) NULL,
    error_message TEXT NULL,
    progress INT NOT NULL DEFAULT 0,
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_wj_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_wj_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    INDEX idx_wj_user_status (user_id, status),
    INDEX idx_wj_comfyui_prompt (comfyui_prompt_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
