package com.promptvault.service;

import org.springframework.web.multipart.MultipartFile;

public interface StorageService {

    /**
     * Upload file and return the public URL.
     */
    String uploadFile(MultipartFile file, String directory);

    /**
     * Delete a file by URL.
     */
    void deleteFile(String fileUrl);
}
