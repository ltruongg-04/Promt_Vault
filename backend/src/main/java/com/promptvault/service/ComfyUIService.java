package com.promptvault.service;

import java.util.Map;

public interface ComfyUIService {

    /**
     * Submit a workflow prompt to ComfyUI server.
     * @param workflowJson The ComfyUI API format JSON with input images injected
     * @return prompt_id from ComfyUI
     */
    String submitPrompt(Map<String, Object> workflowJson);

    /**
     * Check if a prompt has completed execution.
     * @param promptId The ComfyUI prompt ID
     * @return Map with status info (completed, progress, outputs)
     */
    Map<String, Object> checkPromptStatus(String promptId);

    /**
     * Get output file URLs from a completed prompt.
     * @param promptId The ComfyUI prompt ID
     * @return List of output file paths
     */
    java.util.List<String> getOutputFiles(String promptId);

    /**
     * Download an output file from ComfyUI.
     * @param filename The output filename
     * @param subfolder The subfolder (usually empty or "output")
     * @return byte array of the file
     */
    byte[] downloadOutput(String filename, String subfolder);

    /**
     * Upload an image to ComfyUI for use in workflows.
     * @param imageBytes The image data
     * @param filename The filename to save as
     * @return The uploaded filename (may include subfolder)
     */
    String uploadImage(byte[] imageBytes, String filename);

    /**
     * Check if ComfyUI server is reachable.
     */
    boolean isServerAvailable();
}
