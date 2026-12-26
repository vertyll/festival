package com.vertyll.festival.lineup.stage;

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

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.ListResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/admin/stages")
@RequiredArgsConstructor
class StageAdminController {

    private final StageService service;

    @GetMapping
    ListResponse<StageResponse> list(Language language) {
        return new ListResponse<>(service.findAll(language));
    }

    @GetMapping("/{id}")
    StageFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    ResponseEntity<StageFormResponse> create(@Valid @RequestBody StageRequest request, Language language) {
        StageFormResponse created = service.create(request, language);
        return ResponseEntity.created(URI.create("stages/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    StageFormResponse update(@PathVariable ObjectId id, @Valid @RequestBody StageRequest request, Language language) {
        return service.update(id, request, language);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
