package com.vertyll.festival.common;

import java.util.List;

import org.springframework.data.domain.Page;

/** A page of a list that can grow; one that stays short comes whole, as a {@link ListResponse}. */
public record PageResponse<T>(List<T> items, PaginationMeta pagination) {

    public static final String FIRST_OFFSET = "0";
    public static final String DEFAULT_LIMIT = "20";
    public static final int MAX_LIMIT = 100;

    public PageResponse {
        items = List.copyOf(items);
    }

    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(
            page.getContent(),
            new PaginationMeta(page.getTotalElements(), page.getPageable().getOffset(), page.getSize())
        );
    }
}
