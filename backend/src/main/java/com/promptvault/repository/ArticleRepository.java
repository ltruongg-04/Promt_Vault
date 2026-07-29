package com.promptvault.repository;

import com.promptvault.entity.Article;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ArticleRepository extends JpaRepository<Article, Long> {

    Page<Article> findByStatusOrderByPublishedAtDesc(String status, Pageable pageable);

    Optional<Article> findBySlug(String slug);

    Optional<Article> findBySlugAndStatus(String slug, String status);

    boolean existsBySlug(String slug);
}
