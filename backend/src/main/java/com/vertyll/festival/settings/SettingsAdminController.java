package com.vertyll.festival.settings;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Settings administration", description = "Changing the settings of the shop")
@RequestMapping("/admin/settings")
@RequiredArgsConstructor
class SettingsAdminController {

    private final ShopSettingsService service;

    @GetMapping
    @Operation(summary = "Get the settings of the shop to change them")
    ShopSettingsResponse get() {
        return service.currentResponse();
    }

    @PutMapping
    @Operation(summary = "Replace the settings of the shop")
    ShopSettingsResponse update(@Valid @RequestBody ShopSettingsRequest request) {
        return service.update(request);
    }
}
