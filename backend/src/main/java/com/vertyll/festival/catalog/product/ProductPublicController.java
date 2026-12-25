package com.vertyll.festival.catalog.product;

import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.PageResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
class ProductPublicController {

    private final ProductService service;

    @GetMapping
    PageResponse<ProductCardResponse> search(
        @RequestParam(required = false) @Nullable @Size(max = 100) String term,
        @RequestParam(required = false) @Nullable @Size(max = 50) List<ObjectId> ids,
        @RequestParam(defaultValue = "NEWEST") ProductSort sort,
        @RequestParam(defaultValue = PageResponse.FIRST_PAGE) @Min(0) int page,
        @RequestParam(defaultValue = PageResponse.DEFAULT_SIZE) @Min(1) @Max(PageResponse.MAX_SIZE) int size,
        Language language
    ) {
        ProductSearch search = new ProductSearch(term, ids == null ? List.of() : ids);
        return PageResponse.of(service.searchCards(search, PageRequest.of(page, size, sort.toSort()), language));
    }

    @GetMapping("/{id}")
    ProductDetailsResponse details(@PathVariable ObjectId id, Language language) {
        return service.details(id, language);
    }
}
