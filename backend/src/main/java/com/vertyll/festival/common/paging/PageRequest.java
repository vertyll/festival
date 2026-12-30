package com.vertyll.festival.common.paging;

import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Sort;

/**
 * The page of a list to read.
 *
 * @param limit
 *     how many entries it has at the most
 * @param counted
 *     whether the client asks how many entries the whole list has
 * @param sort
 *     an order that ends in a unique field
 */
public record PageRequest(PageCursor from, int limit, boolean counted, Sort sort) {

    /** Without a cursor it is the first page. */
    public static PageRequest of(@Nullable PageCursor cursor, int limit, boolean counted, Sort sort) {
        return new PageRequest(cursor == null ? PageCursor.FIRST : cursor, limit, counted, sort);
    }
}
