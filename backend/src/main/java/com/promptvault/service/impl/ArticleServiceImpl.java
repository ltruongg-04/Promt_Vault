package com.promptvault.service.impl;

import com.promptvault.entity.Article;
import com.promptvault.entity.User;
import com.promptvault.enums.ArticleStatus;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.ArticleRepository;
import com.promptvault.repository.UserRepository;
import com.promptvault.service.ArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ArticleServiceImpl implements ArticleService {

    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<Map<String, Object>> getPublishedArticles(Pageable pageable) {
        return articleRepository.findByStatusOrderByPublishedAtDesc(ArticleStatus.PUBLISHED, pageable)
                .map(this::toSummaryMap);
    }

    @Override
    @Transactional
    public Map<String, Object> getArticleBySlug(String slug) {
        Article article = articleRepository.findBySlugAndStatus(slug, ArticleStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Article", "slug", slug));
        article.setViewCount(article.getViewCount() + 1);
        articleRepository.save(article);
        return toDetailMap(article);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Map<String, Object>> getAllArticles(Pageable pageable) {
        return articleRepository.findAll(pageable).map(this::toSummaryMap);
    }

    @Override
    @Transactional
    public Map<String, Object> createArticle(Long authorId, Map<String, String> data) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", authorId.toString()));

        ArticleStatus articleStatus = ArticleStatus.DRAFT;
        if (data.containsKey("status")) {
            articleStatus = ArticleStatus.valueOf(data.get("status"));
        }

        Article article = Article.builder()
                .author(author)
                .title(data.get("title"))
                .slug(data.get("slug"))
                .summary(data.get("summary"))
                .content(data.get("content"))
                .thumbnailUrl(data.get("thumbnailUrl"))
                .status(articleStatus)
                .build();

        if (article.getStatus() == ArticleStatus.PUBLISHED) {
            article.setPublishedAt(LocalDateTime.now());
        }

        article = articleRepository.save(article);
        return toDetailMap(article);
    }

    @Override
    @Transactional
    public Map<String, Object> updateArticle(Long id, Map<String, String> data) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article", "id", id.toString()));

        if (data.containsKey("title")) article.setTitle(data.get("title"));
        if (data.containsKey("slug")) article.setSlug(data.get("slug"));
        if (data.containsKey("summary")) article.setSummary(data.get("summary"));
        if (data.containsKey("content")) article.setContent(data.get("content"));
        if (data.containsKey("thumbnailUrl")) article.setThumbnailUrl(data.get("thumbnailUrl"));
        if (data.containsKey("status")) {
            ArticleStatus newStatus = ArticleStatus.valueOf(data.get("status"));
            if (newStatus == ArticleStatus.PUBLISHED && article.getPublishedAt() == null) {
                article.setPublishedAt(LocalDateTime.now());
            }
            article.setStatus(newStatus);
        }

        article = articleRepository.save(article);
        return toDetailMap(article);
    }

    @Override
    @Transactional
    public void deleteArticle(Long id) {
        if (!articleRepository.existsById(id)) {
            throw new ResourceNotFoundException("Article", "id", id.toString());
        }
        articleRepository.deleteById(id);
    }

    private Map<String, Object> toSummaryMap(Article a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("title", a.getTitle());
        m.put("slug", a.getSlug());
        m.put("summary", a.getSummary());
        m.put("thumbnailUrl", a.getThumbnailUrl());
        m.put("status", a.getStatus().name());
        m.put("viewCount", a.getViewCount());
        m.put("authorName", a.getAuthor() != null ? a.getAuthor().getUsername() : null);
        m.put("publishedAt", a.getPublishedAt());
        m.put("createdAt", a.getCreatedAt());
        return m;
    }

    private Map<String, Object> toDetailMap(Article a) {
        Map<String, Object> m = toSummaryMap(a);
        m.put("content", a.getContent());
        return m;
    }
}
