package com.promptvault.controller.publicapi;

import com.promptvault.dto.response.MessageResponse;
import com.promptvault.dto.response.PromptResponse;
import com.promptvault.enums.PromptType;
import com.promptvault.service.PromptService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public/prompts")
@RequiredArgsConstructor
public class PublicPromptController {

    private final PromptService promptService;

    @GetMapping
    public ResponseEntity<Page<PromptResponse>> getPrompts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) PromptType promptType,
            @RequestParam(required = false) String toolName,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(promptService.getPublishedPrompts(keyword, categoryId, promptType, toolName, pageable));
    }

    @GetMapping("/popular")
    public ResponseEntity<Page<PromptResponse>> getPopular(
            @PageableDefault(size = 8) Pageable pageable) {
        return ResponseEntity.ok(promptService.getPopularPrompts(pageable));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<PromptResponse> getPromptBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(promptService.getPromptBySlug(slug));
    }

    @PostMapping("/{id}/copy")
    public ResponseEntity<MessageResponse> copyPrompt(@PathVariable Long id) {
        promptService.copyPrompt(id);
        return ResponseEntity.ok(MessageResponse.of("Đã sao chép prompt thành công"));
    }
}
