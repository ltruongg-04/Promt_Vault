package com.promptvault.service.impl;

import com.promptvault.dto.request.PromptRequest;
import com.promptvault.dto.response.PromptResponse;
import com.promptvault.entity.Category;
import com.promptvault.entity.Prompt;
import com.promptvault.entity.Tag;
import com.promptvault.enums.PromptStatus;
import com.promptvault.enums.PromptType;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.CategoryRepository;
import com.promptvault.repository.PromptRepository;
import com.promptvault.repository.TagRepository;
import com.promptvault.service.PromptService;
import com.promptvault.specification.PromptSpecification;
import com.promptvault.util.SlugUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class PromptServiceImpl implements PromptService {

    private final PromptRepository promptRepository;
    private final CategoryRepository categoryRepository;
    private final TagRepository tagRepository;

    // ==========================================
    // Admin
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<PromptResponse> getAllPrompts(String keyword, Long categoryId, PromptType promptType, String status, Pageable pageable) {
        PromptStatus promptStatus = null;
        if (status != null && !status.isBlank()) {
            promptStatus = PromptStatus.valueOf(status);
        }
        Specification<Prompt> spec = PromptSpecification.buildFilter(keyword, categoryId, promptType, null, promptStatus);
        return promptRepository.findAll(spec, pageable).map(PromptResponse::fromEntityDetail);
    }

    @Override
    @Transactional(readOnly = true)
    public PromptResponse getPromptById(Long id) {
        Prompt prompt = promptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prompt", "id", id.toString()));
        return PromptResponse.fromEntityDetail(prompt);
    }

    @Override
    @Transactional
    public PromptResponse createPrompt(PromptRequest request) {
        String slug = (request.getSlug() != null && !request.getSlug().isBlank())
                ? request.getSlug()
                : SlugUtils.toSlug(request.getTitle());

        if (promptRepository.existsBySlug(slug)) {
            slug = slug + "-" + System.currentTimeMillis();
        }

        Prompt prompt = Prompt.builder()
                .title(request.getTitle())
                .slug(slug)
                .description(request.getDescription())
                .promptContent(request.getPromptContent())
                .negativePrompt(request.getNegativePrompt())
                .toolName(request.getToolName())
                .promptType(request.getPromptType())
                .thumbnailUrl(request.getThumbnailUrl())
                .build();

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId().toString()));
            prompt.setCategory(category);
        }

        if (request.getTagIds() != null && !request.getTagIds().isEmpty()) {
            Set<Tag> tags = tagRepository.findByIdIn(request.getTagIds());
            prompt.setTags(tags);
        }

        prompt = promptRepository.save(prompt);
        log.info("Prompt created: {}", prompt.getTitle());
        return PromptResponse.fromEntityDetail(prompt);
    }

    @Override
    @Transactional
    public PromptResponse updatePrompt(Long id, PromptRequest request) {
        Prompt prompt = promptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prompt", "id", id.toString()));

        prompt.setTitle(request.getTitle());
        if (request.getSlug() != null && !request.getSlug().isBlank()) {
            prompt.setSlug(request.getSlug());
        }
        prompt.setDescription(request.getDescription());
        prompt.setPromptContent(request.getPromptContent());
        prompt.setNegativePrompt(request.getNegativePrompt());
        prompt.setToolName(request.getToolName());
        prompt.setPromptType(request.getPromptType());
        prompt.setThumbnailUrl(request.getThumbnailUrl());

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId().toString()));
            prompt.setCategory(category);
        } else {
            prompt.setCategory(null);
        }

        if (request.getTagIds() != null) {
            Set<Tag> tags = request.getTagIds().isEmpty()
                    ? new HashSet<>()
                    : tagRepository.findByIdIn(request.getTagIds());
            prompt.setTags(tags);
        }

        prompt = promptRepository.save(prompt);
        log.info("Prompt updated: {}", prompt.getTitle());
        return PromptResponse.fromEntityDetail(prompt);
    }

    @Override
    @Transactional
    public void deletePrompt(Long id) {
        if (!promptRepository.existsById(id)) {
            throw new ResourceNotFoundException("Prompt", "id", id.toString());
        }
        promptRepository.deleteById(id);
        log.info("Prompt deleted: {}", id);
    }

    // ==========================================
    // Public
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<PromptResponse> getPublishedPrompts(String keyword, Long categoryId, PromptType promptType, String toolName, Pageable pageable) {
        Specification<Prompt> spec = PromptSpecification.buildPublicFilter(keyword, categoryId, promptType, toolName);
        return promptRepository.findAll(spec, pageable).map(PromptResponse::fromEntitySummary);
    }

    @Override
    @Transactional
    public PromptResponse getPromptBySlug(String slug) {
        Prompt prompt = promptRepository.findBySlugAndStatus(slug, PromptStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Prompt", "slug", slug));
        promptRepository.incrementViewCount(prompt.getId());
        return PromptResponse.fromEntityDetail(prompt);
    }

    @Override
    @Transactional
    public void copyPrompt(Long id) {
        if (!promptRepository.existsById(id)) {
            throw new ResourceNotFoundException("Prompt", "id", id.toString());
        }
        promptRepository.incrementCopyCount(id);
        log.info("Prompt copied: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PromptResponse> getPopularPrompts(Pageable pageable) {
        return promptRepository.findPopular(pageable).map(PromptResponse::fromEntitySummary);
    }
}
