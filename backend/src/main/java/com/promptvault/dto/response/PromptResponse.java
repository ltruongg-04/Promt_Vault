package com.promptvault.dto.response;

import com.promptvault.entity.Prompt;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PromptResponse {

    private Long id;
    private String title;
    private String slug;
    private String description;
    private String promptContent;
    private String negativePrompt;
    private String toolName;
    private String promptType;
    private String thumbnailUrl;
    private String status;
    private Integer viewCount;
    private Integer copyCount;

    private Long categoryId;
    private String categoryName;

    private List<TagResponse> tags;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    /**
     * Summary (for list) — no promptContent.
     */
    public static PromptResponse fromEntitySummary(Prompt prompt) {
        PromptResponseBuilder builder = baseBuilder(prompt);
        return builder.build();
    }

    /**
     * Full detail — includes promptContent.
     */
    public static PromptResponse fromEntityDetail(Prompt prompt) {
        PromptResponseBuilder builder = baseBuilder(prompt);
        builder.promptContent(prompt.getPromptContent());
        builder.negativePrompt(prompt.getNegativePrompt());
        builder.description(prompt.getDescription());
        return builder.build();
    }

    private static PromptResponseBuilder baseBuilder(Prompt prompt) {
        PromptResponseBuilder builder = PromptResponse.builder()
                .id(prompt.getId())
                .title(prompt.getTitle())
                .slug(prompt.getSlug())
                .toolName(prompt.getToolName())
                .promptType(prompt.getPromptType().name())
                .thumbnailUrl(prompt.getThumbnailUrl())
                .status(prompt.getStatus().name())
                .viewCount(prompt.getViewCount())
                .copyCount(prompt.getCopyCount())
                .createdAt(prompt.getCreatedAt())
                .updatedAt(prompt.getUpdatedAt());

        if (prompt.getCategory() != null) {
            builder.categoryId(prompt.getCategory().getId())
                    .categoryName(prompt.getCategory().getName());
        }

        if (prompt.getTags() != null) {
            builder.tags(prompt.getTags().stream()
                    .map(TagResponse::fromEntity)
                    .collect(Collectors.toList()));
        }

        return builder;
    }
}
