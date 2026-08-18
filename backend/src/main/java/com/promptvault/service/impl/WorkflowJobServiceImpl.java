package com.promptvault.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.promptvault.config.ComfyUIConfig;
import com.promptvault.entity.WorkflowJob;
import com.promptvault.enums.WorkflowJobStatus;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.UserRepository;
import com.promptvault.repository.WorkflowJobRepository;
import com.promptvault.service.AccessControlService;
import com.promptvault.service.ComfyUIService;
import com.promptvault.service.WorkflowJobService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class WorkflowJobServiceImpl implements WorkflowJobService {

    private final WorkflowJobRepository jobRepository;
    private final UserRepository userRepository;
    private final ComfyUIService comfyUIService;
    private final ComfyUIConfig comfyUIConfig;
    private final AccessControlService accessControlService;
    private final ObjectMapper objectMapper;

    @org.springframework.context.annotation.Lazy
    @org.springframework.beans.factory.annotation.Autowired
    private WorkflowJobService self;

    @Override
    @Transactional
    public WorkflowJob createJob(Long userId, String templateName, Long productId,
                                  MultipartFile productImage, MultipartFile modelImage,
                                  Map<String, String> extraParams) {
        // Check ComfyUI availability
        if (!comfyUIService.isServerAvailable()) {
            throw new IllegalStateException("ComfyUI server is not available. Please try again later.");
        }

        // Check product access if productId is provided
        if (productId != null && !accessControlService.hasAccess(userId, productId)) {
            throw new SecurityException("You don't have access to this workflow product.");
        }

        var user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId.toString()));

        // Upload images to ComfyUI
        String productImageName = null;
        String modelImageName = null;

        try {
            if (productImage != null && !productImage.isEmpty()) {
                String ext = getExtension(productImage.getOriginalFilename());
                productImageName = "pv_product_" + userId + "_" + System.currentTimeMillis() + ext;
                comfyUIService.uploadImage(productImage.getBytes(), productImageName);
            }

            if (modelImage != null && !modelImage.isEmpty()) {
                String ext = getExtension(modelImage.getOriginalFilename());
                modelImageName = "pv_model_" + userId + "_" + System.currentTimeMillis() + ext;
                comfyUIService.uploadImage(modelImage.getBytes(), modelImageName);
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to read uploaded images: " + e.getMessage());
        }

        // Build input data JSON
        Map<String, Object> inputData = new LinkedHashMap<>();
        inputData.put("productImage", productImageName);
        inputData.put("modelImage", modelImageName);
        inputData.put("templateName", templateName);
        if (extraParams != null) {
            inputData.putAll(extraParams);
        }

        String inputDataJson;
        try {
            inputDataJson = objectMapper.writeValueAsString(inputData);
        } catch (Exception e) {
            inputDataJson = "{}";
        }

        WorkflowJob job = WorkflowJob.builder()
                .user(user)
                .templateName(templateName)
                .inputData(inputDataJson)
                .status(WorkflowJobStatus.QUEUED)
                .build();

        job = jobRepository.save(job);
        log.info("Workflow job created: id={}, template={}, user={}", job.getId(), templateName, userId);

        // Process async
        self.processJob(job.getId());

        return job;
    }

    @Override
    @Async
    @Transactional
    public void processJob(Long jobId) {
        WorkflowJob job = jobRepository.findById(jobId).orElse(null);
        if (job == null || job.getStatus() == WorkflowJobStatus.CANCELLED) return;

        try {
            // Update status to RUNNING
            job.setStatus(WorkflowJobStatus.RUNNING);
            job.setStartedAt(LocalDateTime.now());
            jobRepository.save(job);

            // Parse input data
            Map<String, Object> inputData = objectMapper.readValue(
                    job.getInputData(), new TypeReference<Map<String, Object>>() {});

            String productImage = (String) inputData.get("productImage");
            String modelImage = (String) inputData.get("modelImage");

            // Load workflow template
            Map<String, Object> workflow = loadWorkflowTemplate(job.getTemplateName());

            // Inject input images into workflow
            injectInputImages(workflow, productImage, modelImage);

            // Submit to ComfyUI
            String promptId = comfyUIService.submitPrompt(workflow);
            job.setComfyuiPromptId(promptId);
            job.setProgress(10);
            jobRepository.save(job);

            // Poll for completion
            boolean completed = false;
            int attempts = 0;
            while (!completed && attempts < comfyUIConfig.getMaxPollAttempts()) {
                Thread.sleep(comfyUIConfig.getPollIntervalMs());
                attempts++;

                Map<String, Object> status = comfyUIService.checkPromptStatus(promptId);
                completed = Boolean.TRUE.equals(status.get("completed"));

                // Update progress
                int progress = 10 + (int) ((double) attempts / comfyUIConfig.getMaxPollAttempts() * 80);
                job.setProgress(Math.min(progress, 90));
                jobRepository.save(job);

                // Check if job was cancelled
                WorkflowJob freshJob = jobRepository.findById(jobId).orElse(null);
                if (freshJob == null || freshJob.getStatus() == WorkflowJobStatus.CANCELLED) {
                    log.info("Job {} was cancelled during processing", jobId);
                    return;
                }
            }

            if (!completed) {
                throw new RuntimeException("Workflow timed out after " +
                        (comfyUIConfig.getMaxPollAttempts() * comfyUIConfig.getPollIntervalMs() / 1000) + " seconds");
            }

            // Get output files
            List<String> outputFiles = comfyUIService.getOutputFiles(promptId);
            if (outputFiles.isEmpty()) {
                throw new RuntimeException("No output files generated");
            }

            // Download and save the first output (video)
            String outputFilename = outputFiles.get(0);
            byte[] videoData = comfyUIService.downloadOutput(outputFilename, "");

            // Save to local output directory
            Path outputDir = Paths.get(comfyUIConfig.getOutputDir());
            Files.createDirectories(outputDir);
            String savedFilename = "wf_" + jobId + "_" + outputFilename;
            Path outputPath = outputDir.resolve(savedFilename);
            Files.write(outputPath, videoData);

            // Update job
            job.setOutputVideoUrl("/api/v1/workflows/output/" + savedFilename);
            job.setProgress(100);
            job.setStatus(WorkflowJobStatus.COMPLETED);
            job.setCompletedAt(LocalDateTime.now());
            jobRepository.save(job);

            log.info("Workflow job {} completed: output={}", jobId, savedFilename);

        } catch (Exception e) {
            log.error("Workflow job {} failed: {}", jobId, e.getMessage());
            job.setStatus(WorkflowJobStatus.FAILED);
            job.setErrorMessage(e.getMessage());
            job.setCompletedAt(LocalDateTime.now());
            jobRepository.save(job);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Page<WorkflowJob> getUserJobs(Long userId, Pageable pageable) {
        return jobRepository.findByUserId(userId, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<WorkflowJob> getUserJobsByStatus(Long userId, WorkflowJobStatus status, Pageable pageable) {
        return jobRepository.findByUserIdAndStatus(userId, status, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public WorkflowJob getJob(Long jobId, Long userId) {
        return jobRepository.findByIdAndUserId(jobId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("WorkflowJob", "id", jobId.toString()));
    }

    @Override
    @Transactional
    public void cancelJob(Long jobId, Long userId) {
        WorkflowJob job = getJob(jobId, userId);
        if (job.getStatus() == WorkflowJobStatus.QUEUED || job.getStatus() == WorkflowJobStatus.RUNNING) {
            job.setStatus(WorkflowJobStatus.CANCELLED);
            job.setCancelledAt(LocalDateTime.now());
            jobRepository.save(job);
            log.info("Workflow job {} cancelled by user {}", jobId, userId);
        }
    }

    @Override
    public boolean hasWorkflowAccess(Long userId, Long productId) {
        return accessControlService.hasAccess(userId, productId);
    }

    // === Private helpers ===

    @SuppressWarnings("unchecked")
    private Map<String, Object> loadWorkflowTemplate(String templateName) {
        String resourcePath = "/workflows/" + templateName + ".json";
        try (InputStream is = getClass().getResourceAsStream(resourcePath)) {
            if (is == null) {
                throw new ResourceNotFoundException("WorkflowTemplate", "name", templateName);
            }
            return objectMapper.readValue(is, new TypeReference<Map<String, Object>>() {});
        } catch (IOException e) {
            throw new RuntimeException("Failed to load workflow template: " + templateName, e);
        }
    }

    @SuppressWarnings("unchecked")
    private void injectInputImages(Map<String, Object> workflow,
                                    String productImage, String modelImage) {
        // Find LoadImage nodes and inject filenames
        // Convention: node with title containing "product" gets productImage,
        //             node with title containing "model" gets modelImage
        // Fix: thêm instanceof guard trước khi cast để tránh ClassCastException
        //      khi workflow JSON có các node không đúng format expected
        for (Map.Entry<String, Object> entry : workflow.entrySet()) {
            Object rawNode = entry.getValue();
            // Guard: chỉ xử lý nếu value thực sự là Map — tránh ClassCastException
            if (!(rawNode instanceof Map)) continue;

            @SuppressWarnings("unchecked")
            Map<String, Object> node = (Map<String, Object>) rawNode;

            Object rawInputs = node.get("inputs");
            if (!(rawInputs instanceof Map)) continue;
            @SuppressWarnings("unchecked")
            Map<String, Object> inputs = (Map<String, Object>) rawInputs;

            Object rawMeta = node.get("_meta");
            String title = "";
            if (rawMeta instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> meta = (Map<String, Object>) rawMeta;
                Object rawTitle = meta.get("title");
                title = rawTitle instanceof String ? (String) rawTitle : "";
            }

            Object rawClassType = node.get("class_type");
            String classType = rawClassType instanceof String ? (String) rawClassType : "";

            if ("LoadImage".equals(classType)) {
                if (title.toLowerCase().contains("product") && productImage != null) {
                    inputs.put("image", productImage);
                } else if (title.toLowerCase().contains("model") && modelImage != null) {
                    inputs.put("image", modelImage);
                } else if (productImage != null && !inputs.containsKey("image")) {
                    // Default: first LoadImage gets productImage
                    inputs.put("image", productImage);
                }
            }
        }
    }

    private String getExtension(String filename) {
        if (filename == null) return ".png";
        int dot = filename.lastIndexOf('.');
        return dot > 0 ? filename.substring(dot) : ".png";
    }
}
