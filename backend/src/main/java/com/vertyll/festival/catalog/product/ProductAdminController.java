package com.vertyll.festival.catalog.product;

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

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.ListResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
class ProductAdminController {

    private final ProductService service;

    @GetMapping
    ListResponse<ProductAdminResponse> list(Language language) {
        return new ListResponse<>(service.findAllForAdmin(language));
    }

    @GetMapping("/{id}")
    ProductFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ProductFormResponse create(@Valid @RequestBody ProductRequest request, Language language) {
        return service.create(request, language);
    }

    @PutMapping("/{id}")
    ProductFormResponse update(
        @PathVariable ObjectId id,
        @Valid @RequestBody ProductRequest request,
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
