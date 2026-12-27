package com.vertyll.festival.catalog.product;

import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.PageResponse;
import com.vertyll.festival.common.paging.PageCursor;
import com.vertyll.festival.common.paging.PageRequest;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
class ProductPublicController {

    private final ProductService service;

    @GetMapping
    PageResponse<ProductCardResponse> search(
        @RequestParam(required = false) @Nullable @Size(max = 100) String q,
        @RequestParam(required = false) @Nullable @Size(max = 50) List<ObjectId> ids,
        @RequestParam(defaultValue = ProductSort.NEWEST_FIRST) String sort,
        @RequestParam(required = false) @Nullable PageCursor cursor,
        @RequestParam(defaultValue = PageResponse.DEFAULT_LIMIT) @Min(1) @Max(PageResponse.MAX_LIMIT) int limit,
        Language language
    ) {
        ProductSearch search = new ProductSearch(q, ids == null ? List.of() : ids);
        return PageResponse
            .of(service.searchCards(search, PageRequest.of(cursor, limit, ProductSort.parse(sort)), language));
    }

    @GetMapping("/{id}")
    ProductDetailsResponse details(@PathVariable ObjectId id, Language language) {
        return service.details(id, language);
    }
}
