package com.adaptivelearning.builder.controller;

import com.adaptivelearning.builder.dto.LearningPathRequestDto;
import com.adaptivelearning.builder.dto.LearningPathResponseDto;
import com.adaptivelearning.builder.service.LearningPathService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import javax.validation.Valid;

@RestController
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"})
@RequestMapping("/api/learning-paths")
public class LearningPathController {

    private final LearningPathService learningPathService;

    public LearningPathController(LearningPathService learningPathService) {
        this.learningPathService = learningPathService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LearningPathResponseDto createLearningPath(@Valid @RequestBody LearningPathRequestDto requestDto) {
        return learningPathService.createLearningPath(requestDto);
    }

    @GetMapping("/latest")
    public LearningPathResponseDto getLatestLearningPath() {
        return learningPathService.getLatestLearningPath();
    }

    @PutMapping("/{id}")
    public LearningPathResponseDto updateLearningPath(
            @PathVariable Long id,
            @Valid @RequestBody LearningPathRequestDto requestDto) {
        return learningPathService.updateLearningPath(id, requestDto);
    }

    @GetMapping("/{id}")
    public LearningPathResponseDto getLearningPathById(@PathVariable Long id) {
        return learningPathService.getLearningPathById(id);
    }
}
