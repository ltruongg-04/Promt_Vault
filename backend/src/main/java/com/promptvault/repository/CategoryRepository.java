package com.promptvault.repository;

import com.promptvault.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findBySlug(String slug);

    boolean existsBySlug(String slug);

    boolean existsByName(String name);

    @Query("SELECT c FROM Category c WHERE c.status = 'ACTIVE' ORDER BY c.displayOrder ASC")
    List<Category> findAllActive();

    List<Category> findAllByOrderByDisplayOrderAsc();
}
