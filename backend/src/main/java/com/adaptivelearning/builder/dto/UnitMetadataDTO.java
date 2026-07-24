package com.adaptivelearning.builder.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class UnitMetadataDTO {

    private int recommendedMinutes;

    public int getRecommendedMinutes() {
        return recommendedMinutes;
    }

    public void setRecommendedMinutes(int recommendedMinutes) {
        this.recommendedMinutes = recommendedMinutes;
    }
}
