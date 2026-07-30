package com.promptvault.repository;

import com.promptvault.entity.Product;
import com.promptvault.enums.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Optional<Product> findBySlug(String slug);

    @EntityGraph(attributePaths = {"category", "createdBy", "tags"})
    Optional<Product> findBySlugAndStatus(String slug, ProductStatus status);

    boolean existsBySlug(String slug);

    @EntityGraph(attributePaths = {"category", "createdBy"})
    @Query("SELECT p FROM Product p WHERE p.status = 'PUBLISHED' ORDER BY p.soldCount DESC, p.rating DESC")
    Page<Product> findFeatured(Pageable pageable);

    @EntityGraph(attributePaths = {"category", "createdBy"})
    @Query("SELECT p FROM Product p WHERE p.status = 'PUBLISHED' ORDER BY p.createdAt DESC")
    Page<Product> findLatest(Pageable pageable);

    @EntityGraph(attributePaths = {"category", "createdBy"})
    @Query("SELECT p FROM Product p WHERE p.status = 'PUBLISHED' ORDER BY p.viewCount DESC")
    Page<Product> findPopular(Pageable pageable);

    @Modifying
    @Query("UPDATE Product p SET p.viewCount = p.viewCount + 1 WHERE p.id = :id")
    void incrementViewCount(@Param("id") Long id);

    long countByStatus(ProductStatus status);
}
