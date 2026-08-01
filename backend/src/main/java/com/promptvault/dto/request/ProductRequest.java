package com.promptvault.dto.request;

import com.promptvault.enums.AccessType;
import com.promptvault.enums.ProductType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductRequest {

    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(max = 255, message = "Tên sản phẩm tối đa 255 ký tự")
    private String name;

    @Size(max = 280, message = "Slug tối đa 280 ký tự")
    private String slug;

    @Size(max = 500, message = "Mô tả ngắn tối đa 500 ký tự")
    private String shortDescription;

    private String description;

    @NotNull(message = "Loại sản phẩm không được để trống")
    private ProductType productType;

    private AccessType accessType;

    private Long categoryId;

    @DecimalMin(value = "0", message = "Giá không được âm")
    private BigDecimal price;

    @DecimalMin(value = "0", message = "Giá khuyến mãi không được âm")
    private BigDecimal salePrice;

    @Size(max = 500, message = "URL thumbnail tối đa 500 ký tự")
    private String thumbnailUrl;

    @Size(max = 500, message = "URL demo video tối đa 500 ký tự")
    private String demoVideoUrl;

    @Size(max = 20, message = "Version tối đa 20 ký tự")
    private String version;

    private Set<Long> tagIds;

    private List<MediaItem> mediaItems;

    private List<ResourceItem> resourceItems;

    // Workflow-specific fields (JSON arrays stored as List<String>)
    private List<String> benefits;
    private Integer warrantyDays;
    private List<String> workflowSteps;
    private List<String> inputRequirements;
    private List<String> outputFormats;
    private List<String> aiToolsUsed;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MediaItem {
        private String mediaType;
        private String mediaUrl;
        private Integer displayOrder;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ResourceItem {
        private String resourceName;
        private String resourceType;
        private String resourceUrl;
        private Boolean isDownloadable;
    }
}
