package com.vertyll.festival.catalog.attribute;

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
@RequestMapping("/admin/attributes")
@RequiredArgsConstructor
class AttributeAdminController {

    private final AttributeService service;

    @GetMapping
    ListResponse<AttributeResponse> list(Language language) {
        return new ListResponse<>(service.findAll(language));
    }

    @GetMapping("/{id}")
    AttributeFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    ResponseEntity<AttributeFormResponse> create(@Valid @RequestBody AttributeRequest request, Language language) {
        AttributeFormResponse created = service.create(request, language);
        return ResponseEntity.created(URI.create("attributes/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    AttributeFormResponse update(
        @PathVariable ObjectId id,
        @Valid @RequestBody AttributeRequest request,
        Language language
    ) {
        return service.update(id, request, language);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
