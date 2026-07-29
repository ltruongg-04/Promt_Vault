package com.promptvault.dto.request;

import com.promptvault.enums.PromptType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PromptRequest {

    @NotBlank(message = "Tiêu đề không được để trống")
    @Size(max = 255, message = "Tiêu đề tối đa 255 ký tự")
    private String title;

    private String slug;

    private String description;

    @NotBlank(message = "Nội dung prompt không được để trống")
    private String promptContent;

    private String negativePrompt;

    @Size(max = 100, message = "Tên tool tối đa 100 ký tự")
    private String toolName;

    @NotNull(message = "Loại prompt không được để trống")
    private PromptType promptType;

    private String thumbnailUrl;

    private Long categoryId;

    private Set<Long> tagIds;
}
