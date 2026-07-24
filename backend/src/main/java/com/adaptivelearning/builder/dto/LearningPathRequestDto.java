package com.adaptivelearning.builder.dto;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

public class LearningPathRequestDto {

    @NotBlank(message = "name is required")
    @Size(max = 150, message = "name must be 150 characters or less")
    private String name;

    @NotBlank(message = "jsonData is required")
    private String jsonData;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getJsonData() {
        return jsonData;
    }

    public void setJsonData(String jsonData) {
        this.jsonData = jsonData;
    }
}
