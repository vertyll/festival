package com.vertyll.festival.shop.order;

import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.PageResponse;
import com.vertyll.festival.common.paging.PageCursor;
import com.vertyll.festival.common.paging.PageRequest;
import com.vertyll.festival.common.paging.TotalCount;
import com.vertyll.festival.security.UserIdentity;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Orders", description = "Placing an order, and the orders of the signed-in person")
@RequiredArgsConstructor
class CustomerOrderController {

    private static final String IDEMPOTENCY_KEY = "Idempotency-Key";

    private final OrderService service;

    @PostMapping("/orders")
    @Operation(summary = "Place an order")
    @ApiResponse(responseCode = "201", description = "Created", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "503", description = "The shop takes no orders now.")
    @ResponseStatus(HttpStatus.CREATED)
    OrderResponse place(
        @Valid @RequestBody PlaceOrderRequest request,
        @RequestHeader(name = IDEMPOTENCY_KEY, required = false) @Nullable UUID idempotencyKey,
        UserIdentity user,
        Language language
    ) {
        return service.place(user.id(), request, idempotencyKey, language);
    }

    @GetMapping("/account/orders")
    @Operation(summary = "Get the orders of the signed-in person")
    PageResponse<OrderResponse> myOrders(
        @RequestParam(required = false) @Nullable PageCursor cursor,
        @RequestParam(defaultValue = PageResponse.DEFAULT_LIMIT) @Min(1) @Max(PageResponse.MAX_LIMIT) int limit,
        @RequestHeader(name = TotalCount.PREFER, required = false) @Nullable String prefer,
        UserIdentity user,
        Language language
    ) {
        PageRequest page = PageRequest.of(cursor, limit, TotalCount.isAskedForBy(prefer), OrderService.NEWEST_FIRST);
        return PageResponse.of(service.findByCustomer(user.id(), page, language));
    }
}
