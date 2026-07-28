package com.promptvault.entity;

import com.promptvault.enums.ResourceType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "product_resources")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResource extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "resource_name", nullable = false)
    private String resourceName;

    @Enumerated(EnumType.STRING)
    @Column(name = "resource_type", nullable = false)
    private ResourceType resourceType;

    @Column(name = "resource_url", nullable = false, length = 500)
    private String resourceUrl;

    @Column(name = "is_downloadable", nullable = false)
    @Builder.Default
    private Boolean isDownloadable = false;
}
