package com.vertyll.festival.catalog.product;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.PageResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
class ProductAdminController {

    private final ProductService service;

    @GetMapping
    PageResponse<ProductAdminResponse> search(
        @RequestParam(required = false) @Nullable @Size(max = 100) String term,
        @RequestParam(defaultValue = PageResponse.FIRST_PAGE) @Min(0) int page,
        @RequestParam(defaultValue = PageResponse.DEFAULT_SIZE) @Min(1) @Max(PageResponse.MAX_SIZE) int size,
        Language language
    ) {
        Pageable pageable = PageRequest.of(page, size, ProductSort.NEWEST.toSort());
        return PageResponse.of(service.searchForAdmin(term, pageable, language));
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
