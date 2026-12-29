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
import com.vertyll.festival.security.UserIdentity;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
class CustomerOrderController {

    private static final String IDEMPOTENCY_KEY = "Idempotency-Key";

    private final OrderService service;

    @PostMapping("/orders")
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
    PageResponse<OrderResponse> myOrders(
        @RequestParam(required = false) @Nullable PageCursor cursor,
        @RequestParam(defaultValue = PageResponse.DEFAULT_LIMIT) @Min(1) @Max(PageResponse.MAX_LIMIT) int limit,
        UserIdentity user,
        Language language
    ) {
        return PageResponse.of(service.findByCustomer(user.id(), cursor, limit, language));
    }
}
