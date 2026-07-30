package com.promptvault.specification;

import com.promptvault.entity.Prompt;
import com.promptvault.enums.PromptStatus;
import com.promptvault.enums.PromptType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public class PromptSpecification {

    private PromptSpecification() {
    }

    public static Specification<Prompt> buildFilter(
            String keyword,
            Long categoryId,
            PromptType promptType,
            String toolName,
            PromptStatus status
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(root.get("toolName")), pattern)
                ));
            }

            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            if (promptType != null) {
                predicates.add(cb.equal(root.get("promptType"), promptType));
            }

            if (toolName != null && !toolName.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("toolName")), toolName.toLowerCase()));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    public static Specification<Prompt> buildPublicFilter(
            String keyword,
            Long categoryId,
            PromptType promptType,
            String toolName
    ) {
        return buildFilter(keyword, categoryId, promptType, toolName, PromptStatus.PUBLISHED);
    }
}
