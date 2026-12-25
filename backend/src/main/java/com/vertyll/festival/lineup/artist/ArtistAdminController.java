package com.vertyll.festival.lineup.artist;

import jakarta.validation.Valid;

import org.bson.types.ObjectId;
import org.springframework.http.HttpStatus;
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
@RequestMapping("/api/admin/artists")
@RequiredArgsConstructor
class ArtistAdminController {

    private final ArtistService service;

    @GetMapping
    ListResponse<ArtistResponse> list() {
        return new ListResponse<>(service.findNewest(null));
    }

    @GetMapping("/{id}")
    ArtistFormResponse get(@PathVariable ObjectId id) {
        return service.findForForm(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ArtistFormResponse create(@Valid @RequestBody ArtistRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    ArtistFormResponse update(@PathVariable ObjectId id, @Valid @RequestBody ArtistRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
