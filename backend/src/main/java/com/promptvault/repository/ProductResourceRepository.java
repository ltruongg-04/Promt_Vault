package com.promptvault.repository;

import com.promptvault.entity.ProductResource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductResourceRepository extends JpaRepository<ProductResource, Long> {

    List<ProductResource> findByProductId(Long productId);

    void deleteByProductId(Long productId);
}
