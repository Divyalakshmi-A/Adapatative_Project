package com.adaptivelearning.builder.dto;

// This DTO represents the response returned after saving a learning path.
public class LearningPathResponseDto {

    private Long id;
    private String name;
    private String jsonData;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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
