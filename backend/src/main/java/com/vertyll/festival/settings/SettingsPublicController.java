package com.vertyll.festival.settings;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Settings", description = "The settings of the shop")
@RequestMapping("/settings")
@RequiredArgsConstructor
class SettingsPublicController {

    private final ShopSettingsService service;

    @GetMapping
    @Operation(summary = "Get the settings of the shop")
    ShopSettingsResponse get() {
        return service.currentResponse();
    }
}
