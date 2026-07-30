package com.promptvault.dto.response;

import com.promptvault.entity.Product;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResponse {

    private Long id;
    private String name;
    private String slug;
    private String shortDescription;
    private String description;
    private String productType;
    private String accessType;
    private BigDecimal price;
    private BigDecimal salePrice;
    private BigDecimal effectivePrice;
    private String thumbnailUrl;
    private String demoVideoUrl;
    private String version;
    private String status;
    private Integer viewCount;
    private Integer soldCount;
    private BigDecimal rating;
    private Integer reviewCount;
    private List<String> benefits;
    private Integer warrantyDays;

    // Workflow-specific fields
    private List<String> workflowSteps;
    private List<String> inputRequirements;
    private List<String> outputFormats;
    private List<String> aiToolsUsed;

    // Category
    private Long categoryId;
    private String categoryName;
    private String categorySlug;

    // Creator
    private Long createdById;
    private String createdByUsername;

    // Tags
    private List<TagResponse> tags;

    // Media
    private List<MediaResponse> media;

    // Resources (only for admin or purchased)
    private List<ResourceResponse> resources;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MediaResponse {
        private Long id;
        private String mediaType;
        private String mediaUrl;
        private Integer displayOrder;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ResourceResponse {
        private Long id;
        private String resourceName;
        private String resourceType;
        private String resourceUrl;
        private Boolean isDownloadable;
    }

    /**
     * Convert Product entity to response (summary - no description/resources).
     */
    public static ProductResponse fromEntitySummary(Product product) {
        ProductResponseBuilder builder = baseBuilder(product);
        return builder.build();
    }

    /**
     * Convert Product entity to full response (with description, media, tags).
     */
    public static ProductResponse fromEntityDetail(Product product) {
        ProductResponseBuilder builder = baseBuilder(product);
        builder.description(product.getDescription());

        if (product.getMedia() != null) {
            builder.media(product.getMedia().stream()
                    .map(m -> MediaResponse.builder()
                            .id(m.getId())
                            .mediaType(m.getMediaType().name())
                            .mediaUrl(m.getMediaUrl())
                            .displayOrder(m.getDisplayOrder())
                            .build())
                    .collect(Collectors.toList()));
        }

        return builder.build();
    }

    /**
     * Convert Product entity to admin detail (includes resources).
     */
    public static ProductResponse fromEntityAdmin(Product product) {
        ProductResponseBuilder builder = baseBuilder(product);
        builder.description(product.getDescription());

        if (product.getMedia() != null) {
            builder.media(product.getMedia().stream()
                    .map(m -> MediaResponse.builder()
                            .id(m.getId())
                            .mediaType(m.getMediaType().name())
                            .mediaUrl(m.getMediaUrl())
                            .displayOrder(m.getDisplayOrder())
                            .build())
                    .collect(Collectors.toList()));
        }

        if (product.getResources() != null) {
            builder.resources(product.getResources().stream()
                    .map(r -> ResourceResponse.builder()
                            .id(r.getId())
                            .resourceName(r.getResourceName())
                            .resourceType(r.getResourceType().name())
                            .resourceUrl(r.getResourceUrl())
                            .isDownloadable(r.getIsDownloadable())
                            .build())
                    .collect(Collectors.toList()));
        }

        return builder.build();
    }

    private static ProductResponseBuilder baseBuilder(Product product) {
        ProductResponseBuilder builder = ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .shortDescription(product.getShortDescription())
                .productType(product.getProductType().name())
                .accessType(product.getAccessType().name())
                .price(product.getPrice())
                .salePrice(product.getSalePrice())
                .effectivePrice(product.getEffectivePrice())
                .thumbnailUrl(product.getThumbnailUrl())
                .demoVideoUrl(product.getDemoVideoUrl())
                .version(product.getVersion())
                .status(product.getStatus().name())
                .viewCount(product.getViewCount())
                .soldCount(product.getSoldCount())
                .rating(product.getRating())
                .reviewCount(product.getReviewCount())
                .benefits(parseJsonList(product.getBenefits()))
                .warrantyDays(product.getWarrantyDays())
                .workflowSteps(parseJsonList(product.getWorkflowSteps()))
                .inputRequirements(parseJsonList(product.getInputRequirements()))
                .outputFormats(parseJsonList(product.getOutputFormats()))
                .aiToolsUsed(parseJsonList(product.getAiToolsUsed()))
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt());

        if (product.getCategory() != null) {
            builder.categoryId(product.getCategory().getId())
                    .categoryName(product.getCategory().getName())
                    .categorySlug(product.getCategory().getSlug());
        }

        if (product.getCreatedBy() != null) {
            builder.createdById(product.getCreatedBy().getId())
                    .createdByUsername(product.getCreatedBy().getUsername());
        }

        if (product.getTags() != null) {
            builder.tags(product.getTags().stream()
                    .map(TagResponse::fromEntity)
                    .collect(Collectors.toList()));
        }

        return builder;
    }

    private static final ObjectMapper objectMapper = new ObjectMapper();

    private static List<String> parseJsonList(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
