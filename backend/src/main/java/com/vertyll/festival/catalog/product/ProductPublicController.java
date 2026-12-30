package com.vertyll.festival.catalog.product;

import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.PageResponse;
import com.vertyll.festival.common.paging.PageCursor;
import com.vertyll.festival.common.paging.PageRequest;
import com.vertyll.festival.common.paging.TotalCount;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Products", description = "The products of the shop")
@RequestMapping("/products")
@RequiredArgsConstructor
class ProductPublicController {

    private final ProductService service;

    @GetMapping
    @Operation(summary = "Search the products")
    PageResponse<ProductCardResponse> search(
        @RequestParam(required = false) @Nullable @Size(max = 100) String q,
        @RequestParam(required = false) @Nullable @Size(max = 50) List<ObjectId> ids,
        @RequestParam(defaultValue = ProductSort.NEWEST_FIRST) String sort,
        @RequestParam(required = false) @Nullable PageCursor cursor,
        @RequestParam(defaultValue = PageResponse.DEFAULT_LIMIT) @Min(1) @Max(PageResponse.MAX_LIMIT) int limit,
        @RequestHeader(name = TotalCount.PREFER, required = false) @Nullable String prefer,
        Language language
    ) {
        ProductSearch search = new ProductSearch(q, ids == null ? List.of() : ids);
        PageRequest page = PageRequest.of(cursor, limit, TotalCount.isAskedForBy(prefer), ProductSort.parse(sort));
        return PageResponse.of(service.searchCards(search, page, language));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a product")
    ProductDetailsResponse details(@PathVariable ObjectId id, Language language) {
        return service.details(id, language);
    }
}
