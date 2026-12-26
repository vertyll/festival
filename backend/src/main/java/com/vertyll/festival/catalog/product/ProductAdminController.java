package com.vertyll.festival.catalog.product;

import java.net.URI;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
import com.vertyll.festival.common.OffsetPageRequest;
import com.vertyll.festival.common.PageResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/admin/products")
@RequiredArgsConstructor
class ProductAdminController {

    private final ProductService service;

    @GetMapping
    PageResponse<ProductAdminResponse> search(
        @RequestParam(required = false) @Nullable @Size(max = 100) String q,
        @RequestParam(defaultValue = PageResponse.FIRST_OFFSET) @Min(0) int offset,
        @RequestParam(defaultValue = PageResponse.DEFAULT_LIMIT) @Min(1) @Max(PageResponse.MAX_LIMIT) int limit,
        Language language
    ) {
        Pageable pageable = OffsetPageRequest.of(offset, limit, ProductSort.parse(ProductSort.NEWEST_FIRST));
        return PageResponse.of(service.searchForAdmin(q, pageable, language));
    }

    @GetMapping("/{id}")
    ProductFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    ResponseEntity<ProductFormResponse> create(@Valid @RequestBody ProductRequest request, Language language) {
        ProductFormResponse created = service.create(request, language);
        return ResponseEntity.created(URI.create("products/" + created.id())).body(created);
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
