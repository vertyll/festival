package com.vertyll.festival.shop.order;

import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import org.jspecify.annotations.Nullable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.ListResponse;
import com.vertyll.festival.common.PageResponse;
import com.vertyll.festival.common.paging.PageCursor;
import com.vertyll.festival.common.paging.PageRequest;
import com.vertyll.festival.common.paging.TotalCount;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Order administration", description = "Every order of the shop")
@RequestMapping("/admin/orders")
@RequiredArgsConstructor
class OrderAdminController {

    private final OrderService service;

    @GetMapping
    @Operation(summary = "Search the orders")
    PageResponse<OrderResponse> search(
        @RequestParam(required = false) @Nullable @Size(max = 100) String q,
        @RequestParam(required = false) @Nullable List<OrderStatus> status,
        @RequestParam(required = false) @Nullable PageCursor cursor,
        @RequestParam(defaultValue = PageResponse.DEFAULT_LIMIT) @Min(1) @Max(PageResponse.MAX_LIMIT) int limit,
        @RequestHeader(name = TotalCount.PREFER, required = false) @Nullable String prefer,
        Language language
    ) {
        OrderSearch search = new OrderSearch(q, status == null ? List.of() : status);
        PageRequest page = PageRequest.of(cursor, limit, TotalCount.isAskedForBy(prefer), OrderService.NEWEST_FIRST);
        return PageResponse.of(service.search(search, page, language));
    }

    @GetMapping("/statistics")
    @Operation(summary = "Get the numbers of orders and what they brought in the last days")
    ListResponse<OrderStatisticsResponse> statistics(
        @RequestParam @Size(min = 1, max = 10) List<@Min(1) @Max(366) Integer> days
    ) {
        return new ListResponse<>(service.statistics(days));
    }
}
