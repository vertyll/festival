package com.vertyll.festival.shop.order;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.ListResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
class OrderAdminController {

    private final OrderService service;

    @GetMapping
    ListResponse<OrderResponse> list(Language language) {
        return new ListResponse<>(service.findAll(language));
    }
}
