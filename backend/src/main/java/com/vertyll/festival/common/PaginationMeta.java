package com.vertyll.festival.common;

/** Where a page stands in the whole list, apart from its items; the first page is 0. */
public record PaginationMeta(long total, int page, int pageSize, int totalPages, boolean hasMore) {
}
