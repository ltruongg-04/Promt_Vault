package com.promptvault.service;

import com.promptvault.dto.request.PromptRequest;
import com.promptvault.dto.response.PromptResponse;
import com.promptvault.enums.PromptType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PromptService {

    // Admin
    Page<PromptResponse> getAllPrompts(String keyword, Long categoryId, PromptType promptType, String status, Pageable pageable);
    PromptResponse getPromptById(Long id);
    PromptResponse createPrompt(PromptRequest request);
    PromptResponse updatePrompt(Long id, PromptRequest request);
    void deletePrompt(Long id);

    // Public
    Page<PromptResponse> getPublishedPrompts(String keyword, Long categoryId, PromptType promptType, String toolName, Pageable pageable);
    PromptResponse getPromptBySlug(String slug);
    void copyPrompt(Long id);
    Page<PromptResponse> getPopularPrompts(Pageable pageable);
}
