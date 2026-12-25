package com.vertyll.festival.common;

import java.util.List;

import org.springframework.data.domain.Page;

/** A page of a list that can grow; one that stays short comes whole, as a {@link ListResponse}. */
public record PageResponse<T>(List<T> items, PaginationMeta pagination) {

    public static final String FIRST_PAGE = "0";
    public static final String DEFAULT_SIZE = "20";
    public static final int MAX_SIZE = 100;

    public PageResponse {
        items = List.copyOf(items);
    }

    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(
            page.getContent(),
            new PaginationMeta(
                page.getTotalElements(),
                page.getNumber(),
                page.getSize(),
                page.getTotalPages(),
                page.hasNext()
            )
        );
    }
}
