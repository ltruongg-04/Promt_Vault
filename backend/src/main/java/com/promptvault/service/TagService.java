package com.promptvault.service;

import com.promptvault.dto.request.TagRequest;
import com.promptvault.dto.response.TagResponse;

import java.util.List;

public interface TagService {

    List<TagResponse> getAllTags();

    TagResponse createTag(TagRequest request);

    void deleteTag(Long id);
}
