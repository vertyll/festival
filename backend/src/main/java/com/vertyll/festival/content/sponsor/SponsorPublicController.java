package com.vertyll.festival.content.sponsor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.ListResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Sponsors", description = "The sponsors of the festival")
@RequestMapping("/sponsors")
@RequiredArgsConstructor
class SponsorPublicController {

    private final SponsorService service;

    @GetMapping
    @Operation(summary = "Get the sponsors")
    ListResponse<SponsorResponse> list() {
        return new ListResponse<>(service.findAll());
    }
}
