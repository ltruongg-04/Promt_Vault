package com.promptvault.repository;

import com.promptvault.entity.WorkflowJob;
import com.promptvault.enums.WorkflowJobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkflowJobRepository extends JpaRepository<WorkflowJob, Long> {

    Page<WorkflowJob> findByUserId(Long userId, Pageable pageable);

    // Added to support ?status= filter from frontend — prevents 500 on GET /api/v1/workflows/jobs?status=COMPLETED
    Page<WorkflowJob> findByUserIdAndStatus(Long userId, WorkflowJobStatus status, Pageable pageable);

    Optional<WorkflowJob> findByIdAndUserId(Long id, Long userId);

    List<WorkflowJob> findByStatus(WorkflowJobStatus status);

    long countByUserIdAndStatus(Long userId, WorkflowJobStatus status);

    Optional<WorkflowJob> findByComfyuiPromptId(String comfyuiPromptId);
}
