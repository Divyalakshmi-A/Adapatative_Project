package com.adaptivelearning.builder.service;

import com.adaptivelearning.builder.dto.ComponentResponseDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;

// This service reads the JSON file and converts it into a DTO.
@Service
public class ComponentService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    // This method loads the response from resources/data/available-content.example.json.
    public ComponentResponseDTO getComponents() {
        try {
            // Read the file from the classpath as a stream.
            InputStream inputStream = getClass().getClassLoader()
                    .getResourceAsStream("data/available-content.example.json");

            // If the file is missing, throw an exception.
            if (inputStream == null) {
                throw new IllegalStateException("Component JSON file not found");
            }

            // Convert the JSON content into our DTO.
            return objectMapper.readValue(inputStream, ComponentResponseDTO.class);
        } catch (IOException exception) {
            // Wrap the file-read problem in a clear runtime exception.
            throw new IllegalStateException("Failed to read component JSON", exception);
        }
    }
}
