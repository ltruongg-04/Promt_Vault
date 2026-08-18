package com.promptvault.service;

import com.promptvault.entity.WorkflowJob;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

public interface WorkflowJobService {

    /**
     * Create and enqueue a new workflow job.
     */
    WorkflowJob createJob(Long userId, String templateName, Long productId,
                           MultipartFile productImage, MultipartFile modelImage,
                           Map<String, String> extraParams);

    /**
     * Process a queued job (async — submits to ComfyUI, polls, saves output).
     */
    void processJob(Long jobId);

    /**
     * Get user's workflow jobs.
     */
    Page<WorkflowJob> getUserJobs(Long userId, Pageable pageable);

    /**
     * Get user's workflow jobs filtered by status.
     * Added to support frontend ?status= filter param without causing 500.
     */
    Page<WorkflowJob> getUserJobsByStatus(Long userId, com.promptvault.enums.WorkflowJobStatus status, Pageable pageable);

    /**
     * Get a specific job by ID and user.
     */
    WorkflowJob getJob(Long jobId, Long userId);

    /**
     * Cancel a running/queued job.
     */
    void cancelJob(Long jobId, Long userId);

    /**
     * Check if user has access to a workflow template (purchased product).
     */
    boolean hasWorkflowAccess(Long userId, Long productId);
}
