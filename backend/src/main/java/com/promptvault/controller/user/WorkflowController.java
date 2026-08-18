package com.promptvault.controller.user;

import com.promptvault.config.ComfyUIConfig;
import com.promptvault.entity.WorkflowJob;
import com.promptvault.security.CustomUserDetails;
import com.promptvault.service.ComfyUIService;
import com.promptvault.service.WorkflowJobService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;

@RestController
@RequestMapping("/api/v1/workflows")
@RequiredArgsConstructor
public class WorkflowController {

    private final WorkflowJobService workflowJobService;
    private final ComfyUIService comfyUIService;
    private final ComfyUIConfig comfyUIConfig;

    /**
     * Run a workflow: upload images + select template → create job.
     */
    @PostMapping(value = "/run", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> runWorkflow(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam("templateName") String templateName,
            @RequestParam(value = "productId", required = false) Long productId,
            @RequestPart(value = "productImage", required = false) MultipartFile productImage,
            @RequestPart(value = "modelImage", required = false) MultipartFile modelImage) {

        WorkflowJob job = workflowJobService.createJob(
                user.getId(), templateName, productId,
                productImage, modelImage, null);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("jobId", job.getId());
        response.put("status", job.getStatus().name());
        response.put("message", "Workflow job created and queued for processing");

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Get user's workflow jobs.
     * Fix: thêm optional ?status= filter để đồng bộ với frontend (workflow.service.ts)
     */
    @GetMapping("/jobs")
    public ResponseEntity<Page<Map<String, Object>>> getUserJobs(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(value = "status", required = false) String status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {

        Page<Map<String, Object>> jobs;
        if (status != null && !status.isBlank() && !status.equals("ALL")) {
            try {
                com.promptvault.enums.WorkflowJobStatus jobStatus =
                        com.promptvault.enums.WorkflowJobStatus.valueOf(status);
                jobs = workflowJobService.getUserJobsByStatus(user.getId(), jobStatus, pageable)
                        .map(this::mapJobToResponse);
            } catch (IllegalArgumentException e) {
                // Status không hợp lệ → trả toàn bộ thay vì 500
                jobs = workflowJobService.getUserJobs(user.getId(), pageable)
                        .map(this::mapJobToResponse);
            }
        } else {
            jobs = workflowJobService.getUserJobs(user.getId(), pageable)
                    .map(this::mapJobToResponse);
        }

        return ResponseEntity.ok(jobs);
    }

    /**
     * Get job detail + progress.
     */
    @GetMapping("/jobs/{id}")
    public ResponseEntity<Map<String, Object>> getJob(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id) {

        WorkflowJob job = workflowJobService.getJob(id, user.getId());
        return ResponseEntity.ok(mapJobToResponse(job));
    }

    /**
     * Cancel a job.
     */
    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<Map<String, String>> cancelJob(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id) {

        workflowJobService.cancelJob(id, user.getId());
        return ResponseEntity.ok(Map.of("message", "Job cancelled"));
    }

    /**
     * Get available workflow templates.
     */
    @GetMapping("/templates")
    public ResponseEntity<List<Map<String, Object>>> getTemplates() {
        List<Map<String, Object>> templates = new ArrayList<>();

        // Product Ad Video template
        Map<String, Object> productAd = new LinkedHashMap<>();
        productAd.put("id", "product-ad-video");
        productAd.put("name", "Video Quảng Cáo Sản Phẩm");
        productAd.put("description", "Upload ảnh sản phẩm + người mẫu → tạo video quảng cáo tự động");
        productAd.put("inputs", List.of("productImage", "modelImage"));
        productAd.put("outputType", "video");
        productAd.put("estimatedTime", "2-5 phút");
        templates.add(productAd);

        return ResponseEntity.ok(templates);
    }

    /**
     * Serve output file (video).
     */
    @GetMapping("/output/{filename}")
    public ResponseEntity<Resource> getOutputFile(@PathVariable String filename) {
        Path filePath = Paths.get(comfyUIConfig.getOutputDir()).resolve(filename);
        Resource resource = new FileSystemResource(filePath);

        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        String contentType = filename.endsWith(".mp4") ? "video/mp4"
                : filename.endsWith(".webm") ? "video/webm"
                : filename.endsWith(".gif") ? "image/gif"
                : "application/octet-stream";

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                .body(resource);
    }

    /**
     * Check ComfyUI server status.
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getServerStatus() {
        boolean available = comfyUIService.isServerAvailable();
        return ResponseEntity.ok(Map.of(
                "comfyuiAvailable", available,
                "message", available ? "ComfyUI server is running" : "ComfyUI server is offline"
        ));
    }

    // === Helpers ===

    private Map<String, Object> mapJobToResponse(WorkflowJob job) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", job.getId());
        map.put("templateName", job.getTemplateName());
        map.put("status", job.getStatus().name());
        map.put("progress", job.getProgress());
        map.put("outputVideoUrl", job.getOutputVideoUrl());
        map.put("outputThumbnailUrl", job.getOutputThumbnailUrl());
        map.put("errorMessage", job.getErrorMessage());
        // Fix: Convert LocalDateTime → String (ISO-8601) rõ ràng
        // tránh lỗi serialize khi Jackson config chưa có JavaTimeModule
        map.put("startedAt", job.getStartedAt() != null ? job.getStartedAt().toString() : null);
        map.put("completedAt", job.getCompletedAt() != null ? job.getCompletedAt().toString() : null);
        map.put("createdAt", job.getCreatedAt() != null ? job.getCreatedAt().toString() : null);
        return map;
    }
}
