package com.vertyll.festival.content.sponsor;

import jakarta.validation.Valid;

import org.bson.types.ObjectId;
import org.springframework.http.HttpHeaders;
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
import com.vertyll.festival.common.paging.RequestAddress;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Sponsor administration", description = "Adding, changing and removing sponsors")
@RequestMapping("/admin/sponsors")
@RequiredArgsConstructor
class SponsorAdminController {

    private final SponsorService service;
    private final RequestAddress address;

    @GetMapping
    @Operation(summary = "Get the sponsors to change them")
    ListResponse<SponsorResponse> list() {
        return new ListResponse<>(service.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a sponsor to change it")
    SponsorResponse get(@PathVariable ObjectId id) {
        return service.findById(id);
    }

    @PostMapping
    @Operation(summary = "Add a sponsor")
    @ApiResponse(
        responseCode = "201",
        description = "Created",
        useReturnTypeSchema = true,
        headers = {
            @Header(name = HttpHeaders.LOCATION, ref = "#/components/headers/Location")
        }
    )
    ResponseEntity<SponsorResponse> create(@Valid @RequestBody SponsorRequest request) {
        SponsorResponse created = service.create(request);
        return ResponseEntity.created(address.of(created.id())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Replace a sponsor")
    SponsorResponse update(@PathVariable ObjectId id, @Valid @RequestBody SponsorRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a sponsor")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
