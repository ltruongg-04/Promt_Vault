-- =============================================
-- V14: Add workflow-specific fields to products
-- =============================================

ALTER TABLE products ADD COLUMN workflow_steps TEXT COMMENT 'JSON array of workflow steps, e.g. ["Step 1: Upload ảnh","Step 2: Chạy workflow"]';
ALTER TABLE products ADD COLUMN input_requirements TEXT COMMENT 'JSON array of input requirements, e.g. ["Ảnh người mẫu 1024x1024","Ảnh sản phẩm PNG"]';
ALTER TABLE products ADD COLUMN output_formats TEXT COMMENT 'JSON array of output specs, e.g. ["6 video MP4 4K","Ảnh PNG nền trong suốt"]';
ALTER TABLE products ADD COLUMN ai_tools_used TEXT COMMENT 'JSON array of AI tools, e.g. ["ComfyUI","Stable Diffusion","Runway"]';
