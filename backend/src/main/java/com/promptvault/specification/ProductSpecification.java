package com.promptvault.specification;

import com.promptvault.entity.Product;
import com.promptvault.enums.AccessType;
import com.promptvault.enums.ProductStatus;
import com.promptvault.enums.ProductType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Dynamic filtering specifications for Product queries.
 * Combines multiple filters into a single Specification.
 */
public class ProductSpecification {

    private ProductSpecification() {
    }

    public static Specification<Product> buildFilter(
            String keyword,
            Long categoryId,
            ProductType productType,
            AccessType accessType,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            ProductStatus status
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Keyword search (name or short_description)
            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("shortDescription")), pattern)
                ));
            }

            // Category filter
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            // Product type filter
            if (productType != null) {
                predicates.add(cb.equal(root.get("productType"), productType));
            }

            // Access type filter
            if (accessType != null) {
                predicates.add(cb.equal(root.get("accessType"), accessType));
            }

            // Price range filter
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            // Status filter
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    /**
     * Public filter — always restrict to PUBLISHED status.
     */
    public static Specification<Product> buildPublicFilter(
            String keyword,
            Long categoryId,
            ProductType productType,
            AccessType accessType,
            BigDecimal minPrice,
            BigDecimal maxPrice
    ) {
        return buildFilter(keyword, categoryId, productType, accessType, minPrice, maxPrice, ProductStatus.PUBLISHED);
    }
}
