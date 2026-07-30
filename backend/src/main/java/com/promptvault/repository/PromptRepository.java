package com.promptvault.repository;

import com.promptvault.entity.Prompt;
import com.promptvault.enums.PromptStatus;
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
public interface PromptRepository extends JpaRepository<Prompt, Long>, JpaSpecificationExecutor<Prompt> {

    Optional<Prompt> findBySlug(String slug);

    Optional<Prompt> findBySlugAndStatus(String slug, PromptStatus status);

    boolean existsBySlug(String slug);

    @Modifying
    @Query("UPDATE Prompt p SET p.viewCount = p.viewCount + 1 WHERE p.id = :id")
    void incrementViewCount(@Param("id") Long id);

    @Modifying
    @Query("UPDATE Prompt p SET p.copyCount = p.copyCount + 1 WHERE p.id = :id")
    void incrementCopyCount(@Param("id") Long id);

    @EntityGraph(attributePaths = {"category"})
    @Query("SELECT p FROM Prompt p WHERE p.status = 'PUBLISHED' ORDER BY p.copyCount DESC")
    Page<Prompt> findPopular(Pageable pageable);
}
