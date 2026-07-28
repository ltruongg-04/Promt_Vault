package com.promptvault.service.impl;

import com.promptvault.dto.request.TagRequest;
import com.promptvault.dto.response.TagResponse;
import com.promptvault.entity.Tag;
import com.promptvault.exception.BusinessException;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.TagRepository;
import com.promptvault.service.TagService;
import com.promptvault.util.SlugUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TagServiceImpl implements TagService {

    private final TagRepository tagRepository;

    @Override
    @Transactional(readOnly = true)
    public List<TagResponse> getAllTags() {
        return tagRepository.findAllByOrderByNameAsc().stream()
                .map(TagResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TagResponse createTag(TagRequest request) {
        if (tagRepository.existsByName(request.getName())) {
            throw new BusinessException("Tag đã tồn tại");
        }

        String slug = SlugUtils.toSlug(request.getName());
        if (tagRepository.existsBySlug(slug)) {
            slug = slug + "-" + System.currentTimeMillis();
        }

        Tag tag = Tag.builder()
                .name(request.getName())
                .slug(slug)
                .build();

        tag = tagRepository.save(tag);
        log.info("Tag created: {}", tag.getName());
        return TagResponse.fromEntity(tag);
    }

    @Override
    @Transactional
    public void deleteTag(Long id) {
        if (!tagRepository.existsById(id)) {
            throw new ResourceNotFoundException("Tag", "id", id.toString());
        }
        tagRepository.deleteById(id);
        log.info("Tag deleted: {}", id);
    }
}
