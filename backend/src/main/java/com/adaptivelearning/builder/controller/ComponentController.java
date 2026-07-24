package com.adaptivelearning.builder.controller;

import com.adaptivelearning.builder.dto.ComponentResponseDTO;
import com.adaptivelearning.builder.service.ComponentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/components")
public class ComponentController {

    private final ComponentService componentService;

    public ComponentController(ComponentService componentService) {
        this.componentService = componentService;
    }

    @GetMapping
    public ComponentResponseDTO getComponents() {
        return componentService.getComponents();
    }
}
