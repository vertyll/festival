package com.vertyll.festival.catalog.product;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.PageResponse;
import com.vertyll.festival.common.paging.PageCursor;
import com.vertyll.festival.common.paging.PageRequest;
import com.vertyll.festival.common.paging.RequestAddress;
import com.vertyll.festival.common.paging.TotalCount;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Product administration", description = "Adding, changing and removing products")
@RequestMapping("/admin/products")
@RequiredArgsConstructor
class ProductAdminController {

    private final ProductService service;
    private final RequestAddress address;

    @GetMapping
    @Operation(summary = "Search the products to change them")
    PageResponse<ProductAdminResponse> search(
        @RequestParam(required = false) @Nullable @Size(max = 100) String q,
        @RequestParam(required = false) @Nullable PageCursor cursor,
        @RequestParam(defaultValue = PageResponse.DEFAULT_LIMIT) @Min(1) @Max(PageResponse.MAX_LIMIT) int limit,
        @RequestHeader(name = TotalCount.PREFER, required = false) @Nullable String prefer,
        Language language
    ) {
        PageRequest page = PageRequest
            .of(cursor, limit, TotalCount.isAskedForBy(prefer), ProductSort.parse(ProductSort.NEWEST_FIRST));
        return PageResponse.of(service.searchForAdmin(q, page, language));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a product to change it")
    ProductFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    @Operation(summary = "Add a product")
    @ApiResponse(
        responseCode = "201",
        description = "Created",
        useReturnTypeSchema = true,
        headers = {
            @Header(name = HttpHeaders.LOCATION, ref = "#/components/headers/Location")
        }
    )
    ResponseEntity<ProductFormResponse> create(@Valid @RequestBody ProductRequest request, Language language) {
        ProductFormResponse created = service.create(request, language);
        return ResponseEntity.created(address.of(created.id())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Replace a product")
    ProductFormResponse update(
        @PathVariable ObjectId id,
        @Valid @RequestBody ProductRequest request,
        Language language
    ) {
        return service.update(id, request, language);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a product")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
