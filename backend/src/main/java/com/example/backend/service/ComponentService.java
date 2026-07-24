package com.example.backend.service;

import com.example.backend.model.LearningComponent;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class ComponentService {

    public List<LearningComponent> getAllComponents() {
        return Arrays.asList(
                new LearningComponent(1L, "Introduction", "Start with the basics", "Lesson"),
                new LearningComponent(2L, "Quiz", "Check understanding", "Assessment"),
                new LearningComponent(3L, "Video", "Watch a short lesson", "Media"),
                new LearningComponent(4L, "Practice", "Apply your knowledge", "Exercise")
        );
    }
}
