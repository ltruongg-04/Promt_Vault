package com.promptvault.controller.admin;

import com.promptvault.dto.request.PromptRequest;
import com.promptvault.dto.response.PromptResponse;
import com.promptvault.enums.PromptType;
import com.promptvault.service.PromptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/prompts")
@RequiredArgsConstructor
public class AdminPromptController {

    private final PromptService promptService;

    @GetMapping
    public ResponseEntity<Page<PromptResponse>> getAllPrompts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) PromptType promptType,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(promptService.getAllPrompts(keyword, categoryId, promptType, status, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PromptResponse> getPrompt(@PathVariable Long id) {
        return ResponseEntity.ok(promptService.getPromptById(id));
    }

    @PostMapping
    public ResponseEntity<PromptResponse> createPrompt(@Valid @RequestBody PromptRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(promptService.createPrompt(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PromptResponse> updatePrompt(
            @PathVariable Long id,
            @Valid @RequestBody PromptRequest request) {
        return ResponseEntity.ok(promptService.updatePrompt(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePrompt(@PathVariable Long id) {
        promptService.deletePrompt(id);
        return ResponseEntity.noContent().build();
    }
}
