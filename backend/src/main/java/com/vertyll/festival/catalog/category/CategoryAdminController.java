package com.vertyll.festival.catalog.category;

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
@RequestMapping("/admin/categories")
@RequiredArgsConstructor
class CategoryAdminController {

    private final CategoryService service;

    @GetMapping
    ListResponse<CategoryResponse> list(Language language) {
        return new ListResponse<>(service.findAll(language));
    }

    @GetMapping("/{id}")
    CategoryFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    ResponseEntity<CategoryFormResponse> create(@Valid @RequestBody CategoryRequest request, Language language) {
        CategoryFormResponse created = service.create(request, language);
        return ResponseEntity.created(URI.create("categories/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    CategoryFormResponse update(
        @PathVariable ObjectId id,
        @Valid @RequestBody CategoryRequest request,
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
