package com.vertyll.festival.lineup.artist;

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
@Tag(name = "Artist administration", description = "Adding, changing and removing artists")
@RequestMapping("/admin/artists")
@RequiredArgsConstructor
class ArtistAdminController {

    private final ArtistService service;
    private final RequestAddress address;

    @GetMapping
    @Operation(summary = "Get the artists to change them")
    ListResponse<ArtistResponse> list() {
        return new ListResponse<>(service.findNewest(null));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get an artist to change it")
    ArtistFormResponse get(@PathVariable ObjectId id) {
        return service.findForForm(id);
    }

    @PostMapping
    @Operation(summary = "Add an artist")
    @ApiResponse(
        responseCode = "201",
        description = "Created",
        useReturnTypeSchema = true,
        headers = {
            @Header(name = HttpHeaders.LOCATION, ref = "#/components/headers/Location")
        }
    )
    ResponseEntity<ArtistFormResponse> create(@Valid @RequestBody ArtistRequest request) {
        ArtistFormResponse created = service.create(request);
        return ResponseEntity.created(address.of(created.id())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Replace an artist")
    ArtistFormResponse update(@PathVariable ObjectId id, @Valid @RequestBody ArtistRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an artist")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
