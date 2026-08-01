package com.promptvault.service.impl;

import com.promptvault.dto.request.ProductRequest;
import com.promptvault.dto.response.ProductResponse;
import com.promptvault.entity.*;
import com.promptvault.enums.*;
import com.promptvault.exception.BusinessException;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.*;
import com.promptvault.service.ProductService;
import com.promptvault.specification.ProductSpecification;
import com.promptvault.util.SlugUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final TagRepository tagRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    // ==========================================
    // Admin Operations
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllProducts(String keyword, Long categoryId, ProductType productType,
                                                AccessType accessType, ProductStatus status,
                                                BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable) {
        Specification<Product> spec = ProductSpecification.buildFilter(
                keyword, categoryId, productType, accessType, minPrice, maxPrice, status);
        return productRepository.findAll(spec, pageable).map(ProductResponse::fromEntitySummary);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id.toString()));
        return ProductResponse.fromEntityAdmin(product);
    }

    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest request, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", creatorEmail));

        // Generate slug
        String slug = (request.getSlug() != null && !request.getSlug().isBlank())
                ? request.getSlug()
                : SlugUtils.toSlug(request.getName());

        if (productRepository.existsBySlug(slug)) {
            slug = slug + "-" + System.currentTimeMillis();
        }

        Product product = Product.builder()
                .name(request.getName())
                .slug(slug)
                .shortDescription(request.getShortDescription())
                .description(request.getDescription())
                .productType(request.getProductType())
                .accessType(request.getAccessType() != null ? request.getAccessType() : AccessType.ONE_TIME_PURCHASE)
                .price(request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO)
                .salePrice(request.getSalePrice())
                .thumbnailUrl(request.getThumbnailUrl())
                .demoVideoUrl(request.getDemoVideoUrl())
                .version(request.getVersion())
                .createdBy(creator)
                .benefits(toJson(request.getBenefits()))
                .warrantyDays(request.getWarrantyDays() != null ? request.getWarrantyDays() : 15)
                .workflowSteps(toJson(request.getWorkflowSteps()))
                .inputRequirements(toJson(request.getInputRequirements()))
                .outputFormats(toJson(request.getOutputFormats()))
                .aiToolsUsed(toJson(request.getAiToolsUsed()))
                .build();

        // Set category
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId().toString()));
            product.setCategory(category);
        }

        // Set tags
        if (request.getTagIds() != null && !request.getTagIds().isEmpty()) {
            Set<Tag> tags = tagRepository.findByIdIn(request.getTagIds());
            product.setTags(tags);
        }

        // Save product first
        product = productRepository.save(product);

        // Add media
        if (request.getMediaItems() != null) {
            for (ProductRequest.MediaItem item : request.getMediaItems()) {
                ProductMedia media = ProductMedia.builder()
                        .product(product)
                        .mediaType(com.promptvault.enums.MediaType.valueOf(item.getMediaType()))
                        .mediaUrl(item.getMediaUrl())
                        .displayOrder(item.getDisplayOrder() != null ? item.getDisplayOrder() : 0)
                        .build();
                product.getMedia().add(media);
            }
        }

        // Add resources
        if (request.getResourceItems() != null) {
            for (ProductRequest.ResourceItem item : request.getResourceItems()) {
                ProductResource resource = ProductResource.builder()
                        .product(product)
                        .resourceName(item.getResourceName())
                        .resourceType(ResourceType.valueOf(item.getResourceType()))
                        .resourceUrl(item.getResourceUrl())
                        .isDownloadable(item.getIsDownloadable() != null ? item.getIsDownloadable() : false)
                        .build();
                product.getResources().add(resource);
            }
        }

        product = productRepository.save(product);
        log.info("Product created: {} by {}", product.getName(), creatorEmail);
        return ProductResponse.fromEntityAdmin(product);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id.toString()));

        product.setName(request.getName());
        if (request.getSlug() != null && !request.getSlug().isBlank()) {
            product.setSlug(request.getSlug());
        }
        product.setShortDescription(request.getShortDescription());
        product.setDescription(request.getDescription());
        product.setProductType(request.getProductType());
        if (request.getAccessType() != null) {
            product.setAccessType(request.getAccessType());
        }
        if (request.getPrice() != null) {
            product.setPrice(request.getPrice());
        }
        product.setSalePrice(request.getSalePrice());
        product.setThumbnailUrl(request.getThumbnailUrl());
        product.setDemoVideoUrl(request.getDemoVideoUrl());
        product.setVersion(request.getVersion());

        // Update workflow-specific fields
        if (request.getBenefits() != null) {
            product.setBenefits(toJson(request.getBenefits()));
        }
        if (request.getWarrantyDays() != null) {
            product.setWarrantyDays(request.getWarrantyDays());
        }
        product.setWorkflowSteps(toJson(request.getWorkflowSteps()));
        product.setInputRequirements(toJson(request.getInputRequirements()));
        product.setOutputFormats(toJson(request.getOutputFormats()));
        product.setAiToolsUsed(toJson(request.getAiToolsUsed()));

        // Update category
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId().toString()));
            product.setCategory(category);
        } else {
            product.setCategory(null);
        }

        // Update tags
        if (request.getTagIds() != null) {
            Set<Tag> tags = request.getTagIds().isEmpty()
                    ? new HashSet<>()
                    : tagRepository.findByIdIn(request.getTagIds());
            product.setTags(tags);
        }

        // Update media (replace all)
        if (request.getMediaItems() != null) {
            product.getMedia().clear();
            for (ProductRequest.MediaItem item : request.getMediaItems()) {
                ProductMedia media = ProductMedia.builder()
                        .product(product)
                        .mediaType(com.promptvault.enums.MediaType.valueOf(item.getMediaType()))
                        .mediaUrl(item.getMediaUrl())
                        .displayOrder(item.getDisplayOrder() != null ? item.getDisplayOrder() : 0)
                        .build();
                product.getMedia().add(media);
            }
        }

        // Update resources (replace all)
        if (request.getResourceItems() != null) {
            product.getResources().clear();
            for (ProductRequest.ResourceItem item : request.getResourceItems()) {
                ProductResource resource = ProductResource.builder()
                        .product(product)
                        .resourceName(item.getResourceName())
                        .resourceType(ResourceType.valueOf(item.getResourceType()))
                        .resourceUrl(item.getResourceUrl())
                        .isDownloadable(item.getIsDownloadable() != null ? item.getIsDownloadable() : false)
                        .build();
                product.getResources().add(resource);
            }
        }

        product = productRepository.save(product);
        log.info("Product updated: {}", product.getName());
        return ProductResponse.fromEntityAdmin(product);
    }

    @Override
    @Transactional
    public void updateProductStatus(Long id, ProductStatus status) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id.toString()));
        product.setStatus(status);
        productRepository.save(product);
        log.info("Product status updated: {} → {}", product.getName(), status);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product", "id", id.toString());
        }
        productRepository.deleteById(id);
        log.info("Product deleted: {}", id);
    }

    // ==========================================
    // Public Operations
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getPublishedProducts(String keyword, Long categoryId, ProductType productType,
                                                       AccessType accessType, BigDecimal minPrice, BigDecimal maxPrice,
                                                       Pageable pageable) {
        Specification<Product> spec = ProductSpecification.buildPublicFilter(
                keyword, categoryId, productType, accessType, minPrice, maxPrice);
        return productRepository.findAll(spec, pageable).map(ProductResponse::fromEntitySummary);
    }

    @Override
    @Transactional
    public ProductResponse getProductBySlug(String slug) {
        Product product = productRepository.findBySlugAndStatus(slug, ProductStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "slug", slug));

        // Increment view count
        productRepository.incrementViewCount(product.getId());

        return ProductResponse.fromEntityDetail(product);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getFeaturedProducts(Pageable pageable) {
        return productRepository.findFeatured(pageable).map(ProductResponse::fromEntitySummary);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getLatestProducts(Pageable pageable) {
        return productRepository.findLatest(pageable).map(ProductResponse::fromEntitySummary);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getPopularProducts(Pageable pageable) {
        return productRepository.findPopular(pageable).map(ProductResponse::fromEntitySummary);
    }

    // ==========================================
    // Helpers
    // ==========================================

    private String toJson(List<String> list) {
        if (list == null || list.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(list);
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize list to JSON", e);
            return null;
        }
    }
}
