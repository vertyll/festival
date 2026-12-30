package com.vertyll.festival.common;

import java.util.List;

import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.paging.CursorPage;
import com.vertyll.festival.common.paging.PageCursor;
import com.vertyll.festival.common.paging.TotalCount;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * A page of a list that can grow, with a link to each page one can go to from it; a list that stays short comes whole,
 * as a {@link ListResponse}.
 *
 * @param total
 *     how many entries the whole list has, for who asks for it with {@link TotalCount#PREFER}
 */
public record PageResponse<T>(
    List<T> items,
    @JsonInclude(JsonInclude.Include.NON_NULL) @Nullable Long total,
    PageCursor self,
    PageCursor first,
    @JsonInclude(JsonInclude.Include.NON_NULL) @Nullable PageCursor prev,
    @JsonInclude(JsonInclude.Include.NON_NULL) @Nullable PageCursor next,
    PageCursor last
) {

    public static final String DEFAULT_LIMIT = "20";
    public static final int MAX_LIMIT = 100;

    public PageResponse {
        items = List.copyOf(items);
    }

    public static <T> PageResponse<T> of(CursorPage<T> page) {
        return new PageResponse<>(
            page.items(),
            page.total(),
            page.self(),
            PageCursor.FIRST,
            page.prev(),
            page.next(),
            PageCursor.LAST
        );
    }
}
