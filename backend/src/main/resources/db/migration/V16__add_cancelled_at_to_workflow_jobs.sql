ALTER TABLE workflow_jobs ADD COLUMN cancelled_at DATETIME NULL AFTER completed_at;
