package com.vertyll.festival.content.sponsor;

import java.net.URI;

import jakarta.validation.Valid;

import org.bson.types.ObjectId;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.ListResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/admin/sponsors")
@RequiredArgsConstructor
class SponsorAdminController {

    private final SponsorService service;

    @GetMapping
    ListResponse<SponsorResponse> list() {
        return new ListResponse<>(service.findAll());
    }

    @GetMapping("/{id}")
    SponsorResponse get(@PathVariable ObjectId id) {
        return service.findById(id);
    }

    @PostMapping
    ResponseEntity<SponsorResponse> create(@Valid @RequestBody SponsorRequest request) {
        SponsorResponse created = service.create(request);
        return ResponseEntity.created(URI.create("sponsors/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    SponsorResponse update(@PathVariable ObjectId id, @Valid @RequestBody SponsorRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
