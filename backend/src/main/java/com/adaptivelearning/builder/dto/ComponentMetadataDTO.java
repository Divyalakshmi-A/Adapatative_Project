package com.adaptivelearning.builder.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class ComponentMetadataDTO {

    private AssessmentMetadataDTO assessment;
    private UnitMetadataDTO unit;

    public AssessmentMetadataDTO getAssessment() {
        return assessment;
    }

    public void setAssessment(AssessmentMetadataDTO assessment) {
        this.assessment = assessment;
    }

    public UnitMetadataDTO getUnit() {
        return unit;
    }

    public void setUnit(UnitMetadataDTO unit) {
        this.unit = unit;
    }
}
