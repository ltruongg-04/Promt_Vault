package com.promptvault.entity;

import com.promptvault.enums.AccessType;
import com.promptvault.enums.ProductStatus;
import com.promptvault.enums.ProductType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "slug", nullable = false, unique = true, length = 280)
    private String slug;

    @Column(name = "short_description", length = 500)
    private String shortDescription;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "product_type", nullable = false)
    private ProductType productType;

    @Enumerated(EnumType.STRING)
    @Column(name = "access_type", nullable = false)
    @Builder.Default
    private AccessType accessType = AccessType.ONE_TIME_PURCHASE;

    @Column(name = "price", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal price = BigDecimal.ZERO;

    @Column(name = "sale_price", precision = 12, scale = 2)
    private BigDecimal salePrice;

    @Column(name = "thumbnail_url", length = 500)
    private String thumbnailUrl;

    @Column(name = "demo_video_url", length = 500)
    private String demoVideoUrl;

    @Column(name = "version", length = 20)
    private String version;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private ProductStatus status = ProductStatus.DRAFT;

    @Column(name = "view_count", nullable = false)
    @Builder.Default
    private Integer viewCount = 0;

    @Column(name = "sold_count", nullable = false)
    @Builder.Default
    private Integer soldCount = 0;

    @Column(name = "rating", nullable = false, precision = 2, scale = 1)
    @Builder.Default
    private BigDecimal rating = BigDecimal.ZERO;

    @Column(name = "review_count", nullable = false)
    @Builder.Default
    private Integer reviewCount = 0;

    @Column(name = "benefits", columnDefinition = "TEXT")
    private String benefits; // JSON array string, e.g. ["File gốc", "Hướng dẫn chi tiết"]

    @Column(name = "warranty_days", nullable = false)
    @Builder.Default
    private Integer warrantyDays = 15;

    @Column(name = "workflow_steps", columnDefinition = "TEXT")
    private String workflowSteps; // JSON array, e.g. ["Bước 1: Upload ảnh","Bước 2: Chạy workflow"]

    @Column(name = "input_requirements", columnDefinition = "TEXT")
    private String inputRequirements; // JSON array, e.g. ["Ảnh người mẫu 1024x1024","Ảnh sản phẩm PNG"]

    @Column(name = "output_formats", columnDefinition = "TEXT")
    private String outputFormats; // JSON array, e.g. ["6 video MP4 4K","Ảnh PNG transparent"]

    @Column(name = "ai_tools_used", columnDefinition = "TEXT")
    private String aiToolsUsed; // JSON array, e.g. ["ComfyUI","Stable Diffusion","Runway"]

    // Relationships

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    @Builder.Default
    private List<ProductMedia> media = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ProductResource> resources = new ArrayList<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "product_tags",
            joinColumns = @JoinColumn(name = "product_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    @Builder.Default
    private Set<Tag> tags = new HashSet<>();

    // Helper methods

    public BigDecimal getEffectivePrice() {
        if (salePrice != null && salePrice.compareTo(BigDecimal.ZERO) > 0) {
            return salePrice;
        }
        return price;
    }

    public boolean isFree() {
        return accessType == AccessType.FREE;
    }
}
