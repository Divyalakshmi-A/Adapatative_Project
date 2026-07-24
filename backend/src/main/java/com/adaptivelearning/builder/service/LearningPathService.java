package com.adaptivelearning.builder.service;

import com.adaptivelearning.builder.dto.LearningPathRequestDto;
import com.adaptivelearning.builder.dto.LearningPathResponseDto;
import com.adaptivelearning.builder.entity.LearningPathEntity;
import com.adaptivelearning.builder.exception.ResourceNotFoundException;
import com.adaptivelearning.builder.repository.LearningPathRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;

@Service
@Transactional
public class LearningPathService {

    private final LearningPathRepository learningPathRepository;
    private final ObjectMapper objectMapper;

    public LearningPathService(LearningPathRepository learningPathRepository, ObjectMapper objectMapper) {
        this.learningPathRepository = learningPathRepository;
        this.objectMapper = objectMapper;
    }

    public LearningPathResponseDto createLearningPath(LearningPathRequestDto requestDto) {
        validateLearningPathJson(requestDto.getJsonData());

        LearningPathEntity entity = new LearningPathEntity();
        entity.setName(requestDto.getName());
        entity.setJsonData(requestDto.getJsonData());

        LearningPathEntity savedEntity = learningPathRepository.saveAndFlush(entity);

        return toResponseDto(savedEntity);
    }

    @Transactional(readOnly = true)
    public LearningPathResponseDto getLearningPathById(Long id) {
        return toResponseDto(findLearningPathById(id));
    }

    @Transactional(readOnly = true)
    public LearningPathResponseDto getLatestLearningPath() {
        LearningPathEntity entity = learningPathRepository.findTopByOrderByIdDesc()
                .orElseThrow(() -> new ResourceNotFoundException("No saved draft found"));
        return toResponseDto(entity);
    }

    public LearningPathResponseDto updateLearningPath(Long id, LearningPathRequestDto requestDto) {
        validateLearningPathJson(requestDto.getJsonData());

        LearningPathEntity entity = findLearningPathById(id);
        entity.setName(requestDto.getName());
        entity.setJsonData(requestDto.getJsonData());

        return toResponseDto(learningPathRepository.saveAndFlush(entity));
    }

    private LearningPathEntity findLearningPathById(Long id) {
        return learningPathRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Learning path not found with id: " + id));
    }

    private LearningPathResponseDto toResponseDto(LearningPathEntity entity) {
        LearningPathResponseDto responseDto = new LearningPathResponseDto();
        responseDto.setId(entity.getId());
        responseDto.setName(entity.getName());
        responseDto.setJsonData(entity.getJsonData());
        return responseDto;
    }

    private void validateLearningPathJson(String jsonData) {
        try {
            JsonNode root = objectMapper.readTree(jsonData);

            if (!root.hasNonNull("name") || !root.hasNonNull("status")
                    || !root.has("nodes") || !root.get("nodes").isArray()
                    || !root.has("edges") || !root.get("edges").isArray()) {
                throw new IllegalArgumentException("jsonData must include name, status, nodes, and edges");
            }

            if (root.get("nodes").size() < 2) {
                throw new IllegalArgumentException("learning path must include at least two nodes");
            }

            for (JsonNode node : root.get("nodes")) {
                if (!node.hasNonNull("id") || !node.hasNonNull("componentId")
                        || !node.hasNonNull("type") || !node.hasNonNull("label")
                        || !node.has("position")) {
                    throw new IllegalArgumentException("each node must include id, componentId, type, label, and position");
                }
            }

            for (JsonNode edge : root.get("edges")) {
                if (!edge.hasNonNull("id") || !edge.hasNonNull("sourceNodeId")
                        || !edge.hasNonNull("targetNodeId") || !edge.has("conditions")) {
                    throw new IllegalArgumentException("each edge must include id, sourceNodeId, targetNodeId, and conditions");
                }
            }
        } catch (IOException exception) {
            throw new IllegalArgumentException("jsonData must be valid JSON", exception);
        }
    }
}
