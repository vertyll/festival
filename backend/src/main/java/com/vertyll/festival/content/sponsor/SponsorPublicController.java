package com.vertyll.festival.content.sponsor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.ListResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/sponsors")
@RequiredArgsConstructor
class SponsorPublicController {

    private final SponsorService service;

    @GetMapping
    ListResponse<SponsorResponse> list() {
        return new ListResponse<>(service.findAll());
    }
}
