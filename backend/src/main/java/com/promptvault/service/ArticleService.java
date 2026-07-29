package com.promptvault.service;

import com.promptvault.entity.Article;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Map;

public interface ArticleService {
    // Public
    Page<Map<String, Object>> getPublishedArticles(Pageable pageable);
    Map<String, Object> getArticleBySlug(String slug);

    // Admin
    Page<Map<String, Object>> getAllArticles(Pageable pageable);
    Map<String, Object> createArticle(Long authorId, Map<String, String> data);
    Map<String, Object> updateArticle(Long id, Map<String, String> data);
    void deleteArticle(Long id);
}
