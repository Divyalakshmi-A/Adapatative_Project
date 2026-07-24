package com.adaptivelearning.builder.service;

import com.adaptivelearning.builder.dto.ComponentResponseDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;

@Service
public class ComponentService {

    private final ObjectMapper objectMapper;

    public ComponentService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public ComponentResponseDTO getComponents() {
        try {
            InputStream inputStream = getClass().getClassLoader()
                    .getResourceAsStream("data/available-content.example.json");

            if (inputStream == null) {
                throw new IllegalStateException("Component JSON file not found");
            }

            return objectMapper.readValue(inputStream, ComponentResponseDTO.class);
        } catch (IOException exception) {
            throw new IllegalStateException("Failed to read component JSON", exception);
        }
    }
}
