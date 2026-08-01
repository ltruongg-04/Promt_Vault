package com.promptvault.service.impl;

import com.promptvault.config.ComfyUIConfig;
import com.promptvault.service.ComfyUIService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ComfyUIServiceImpl implements ComfyUIService {

    private final ComfyUIConfig config;
    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate = new RestTemplate();

    @Override
    public String submitPrompt(Map<String, Object> workflowJson) {
        String url = config.getBaseUrl() + "/prompt";

        Map<String, Object> body = new HashMap<>();
        body.put("prompt", workflowJson);

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);

            if (response.getBody() != null && response.getBody().containsKey("prompt_id")) {
                String promptId = (String) response.getBody().get("prompt_id");
                log.info("ComfyUI prompt submitted: {}", promptId);
                return promptId;
            }

            log.error("ComfyUI submit failed: {}", response.getBody());
            throw new RuntimeException("Failed to submit prompt to ComfyUI");
        } catch (Exception e) {
            log.error("ComfyUI submit error: {}", e.getMessage());
            throw new RuntimeException("ComfyUI server error: " + e.getMessage(), e);
        }
    }

    @Override
    @SuppressWarnings("unchecked")
    public Map<String, Object> checkPromptStatus(String promptId) {
        String url = config.getBaseUrl() + "/history/" + promptId;

        try {
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            Map<String, Object> history = response.getBody();

            Map<String, Object> result = new HashMap<>();

            if (history == null || history.isEmpty()) {
                result.put("completed", false);
                result.put("progress", 0);
                return result;
            }

            Map<String, Object> promptHistory = (Map<String, Object>) history.get(promptId);
            if (promptHistory == null) {
                result.put("completed", false);
                result.put("progress", 0);
                return result;
            }

            Map<String, Object> status = (Map<String, Object>) promptHistory.get("status");
            boolean completed = status != null && Boolean.TRUE.equals(status.get("completed"));

            result.put("completed", completed);
            result.put("progress", completed ? 100 : 50);

            if (completed) {
                Map<String, Object> outputs = (Map<String, Object>) promptHistory.get("outputs");
                result.put("outputs", outputs);
            }

            return result;
        } catch (Exception e) {
            log.debug("ComfyUI status check: {}", e.getMessage());
            Map<String, Object> result = new HashMap<>();
            result.put("completed", false);
            result.put("progress", 0);
            return result;
        }
    }

    @Override
    @SuppressWarnings("unchecked")
    public List<String> getOutputFiles(String promptId) {
        Map<String, Object> status = checkPromptStatus(promptId);
        List<String> files = new ArrayList<>();

        if (!Boolean.TRUE.equals(status.get("completed"))) {
            return files;
        }

        Map<String, Object> outputs = (Map<String, Object>) status.get("outputs");
        if (outputs == null) return files;

        // Iterate through all node outputs
        for (Object nodeOutput : outputs.values()) {
            Map<String, Object> nodeMap = (Map<String, Object>) nodeOutput;

            // Check for video/gif outputs
            if (nodeMap.containsKey("gifs")) {
                List<Map<String, Object>> gifs = (List<Map<String, Object>>) nodeMap.get("gifs");
                for (Map<String, Object> gif : gifs) {
                    files.add((String) gif.get("filename"));
                }
            }

            // Check for image outputs
            if (nodeMap.containsKey("images")) {
                List<Map<String, Object>> images = (List<Map<String, Object>>) nodeMap.get("images");
                for (Map<String, Object> image : images) {
                    files.add((String) image.get("filename"));
                }
            }
        }

        log.info("ComfyUI output files for {}: {}", promptId, files);
        return files;
    }

    @Override
    public byte[] downloadOutput(String filename, String subfolder) {
        String url = config.getBaseUrl() + "/view?filename=" + filename;
        if (subfolder != null && !subfolder.isEmpty()) {
            url += "&subfolder=" + subfolder;
        }
        url += "&type=output";

        try {
            ResponseEntity<byte[]> response = restTemplate.getForEntity(url, byte[].class);
            return response.getBody();
        } catch (Exception e) {
            log.error("ComfyUI download error for {}: {}", filename, e.getMessage());
            throw new RuntimeException("Failed to download from ComfyUI: " + e.getMessage());
        }
    }

    @Override
    public String uploadImage(byte[] imageBytes, String filename) {
        String url = config.getBaseUrl() + "/upload/image";

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("image", new ByteArrayResource(imageBytes) {
                @Override
                public String getFilename() {
                    return filename;
                }
            });
            body.add("overwrite", "true");

            HttpEntity<MultiValueMap<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);

            if (response.getBody() != null && response.getBody().containsKey("name")) {
                String uploadedName = (String) response.getBody().get("name");
                log.info("Image uploaded to ComfyUI: {}", uploadedName);
                return uploadedName;
            }

            return filename;
        } catch (Exception e) {
            log.error("ComfyUI upload error: {}", e.getMessage());
            throw new RuntimeException("Failed to upload to ComfyUI: " + e.getMessage());
        }
    }

    @Override
    public boolean isServerAvailable() {
        try {
            String url = config.getBaseUrl() + "/system_stats";
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            return response.getStatusCode() == HttpStatus.OK;
        } catch (Exception e) {
            return false;
        }
    }
}
