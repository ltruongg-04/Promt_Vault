package com.promptvault.service.impl;

import com.promptvault.exception.BusinessException;
import com.promptvault.service.StorageService;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

/**
 * Local file storage implementation.
 * Files are stored in the configured upload directory and served via WebConfig.
 * Will be replaced by Cloudflare R2 in production.
 */
@Service
@Slf4j
public class LocalStorageServiceImpl implements StorageService {

    @Value("${app.upload.dir:./uploads}")
    private String uploadDir;

    @Value("${app.upload.allowed-image-types:image/jpeg,image/png,image/webp,image/gif}")
    private List<String> allowedImageTypes;

    @Value("${app.upload.allowed-video-types:video/mp4,video/webm}")
    private List<String> allowedVideoTypes;

    @Value("${app.upload.allowed-doc-types:application/pdf,application/zip}")
    private List<String> allowedDocTypes;

    @PostConstruct
    public void init() {
        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            // Create subdirectories
            Files.createDirectories(uploadPath.resolve("images"));
            Files.createDirectories(uploadPath.resolve("videos"));
            Files.createDirectories(uploadPath.resolve("files"));
            log.info("Upload directory initialized: {}", uploadPath.toAbsolutePath());
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }
    }

    @Override
    public String uploadFile(MultipartFile file, String directory) {
        if (file.isEmpty()) {
            throw new BusinessException("File trống");
        }

        // Validate content type based on directory
        validateContentType(file, directory);

        try {
            String originalFilename = file.getOriginalFilename();
            String extension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }

            // Sanitize extension — reject dangerous file types
            String lowerExt = extension.toLowerCase();
            if (lowerExt.matches("\\.(jsp|jspx|php|html|htm|exe|bat|cmd|sh|py|rb|pl)")) {
                throw new BusinessException("Loại file không được phép: " + extension);
            }

            // Generate unique filename
            String filename = UUID.randomUUID() + extension;
            Path targetDir = Paths.get(uploadDir, directory);
            Files.createDirectories(targetDir);
            Path targetPath = targetDir.resolve(filename);

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            // Return relative URL (served by WebConfig)
            String fileUrl = "/uploads/" + directory + "/" + filename;
            log.info("File uploaded: {}", fileUrl);
            return fileUrl;

        } catch (IOException e) {
            log.error("Failed to upload file: {}", e.getMessage());
            throw new BusinessException("Không thể upload file: " + e.getMessage());
        }
    }

    @Override
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || !fileUrl.startsWith("/uploads/")) {
            return;
        }

        try {
            String relativePath = fileUrl.substring("/uploads/".length());
            Path filePath = Paths.get(uploadDir, relativePath);
            if (Files.exists(filePath)) {
                Files.delete(filePath);
                log.info("File deleted: {}", fileUrl);
            }
        } catch (IOException e) {
            log.warn("Failed to delete file {}: {}", fileUrl, e.getMessage());
        }
    }

    /**
     * Validate that the uploaded file's content type matches the allowed types
     * for the target directory.
     */
    private void validateContentType(MultipartFile file, String directory) {
        String contentType = file.getContentType();
        if (contentType == null || contentType.isBlank()) {
            throw new BusinessException("Không thể xác định loại file");
        }

        List<String> allowedTypes = switch (directory) {
            case "images" -> allowedImageTypes;
            case "videos" -> allowedVideoTypes;
            case "files" -> allowedDocTypes;
            default -> throw new BusinessException("Thư mục upload không hợp lệ: " + directory);
        };

        if (!allowedTypes.contains(contentType)) {
            throw new BusinessException(
                    "Loại file không được phép: " + contentType + ". Cho phép: " + String.join(", ", allowedTypes));
        }
    }
}
