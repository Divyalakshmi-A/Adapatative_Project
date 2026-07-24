package com.adaptivelearning.builder.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

// This DTO matches the JSON structure returned by the API.
@JsonIgnoreProperties(ignoreUnknown = true)
public class ComponentResponseDTO {

    private List<ComponentItemDTO> items;
    private int totalCount;

    public List<ComponentItemDTO> getItems() {
        return items;
    }

    public void setItems(List<ComponentItemDTO> items) {
        this.items = items;
    }

    public int getTotalCount() {
        return totalCount;
    }

    public void setTotalCount(int totalCount) {
        this.totalCount = totalCount;
    }
}
