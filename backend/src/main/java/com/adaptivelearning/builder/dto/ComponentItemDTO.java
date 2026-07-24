package com.adaptivelearning.builder.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

// This DTO represents one component item from the JSON file.
@JsonIgnoreProperties(ignoreUnknown = true)
public class ComponentItemDTO {

    private String id;
    private String title;
    private String shortDescription;
    private String type;
    private int approximateDurationMinutes;
    private ComponentMetadataDTO metadata;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getShortDescription() {
        return shortDescription;
    }

    public void setShortDescription(String shortDescription) {
        this.shortDescription = shortDescription;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public int getApproximateDurationMinutes() {
        return approximateDurationMinutes;
    }

    public void setApproximateDurationMinutes(int approximateDurationMinutes) {
        this.approximateDurationMinutes = approximateDurationMinutes;
    }

    public ComponentMetadataDTO getMetadata() {
        return metadata;
    }

    public void setMetadata(ComponentMetadataDTO metadata) {
        this.metadata = metadata;
    }
}
