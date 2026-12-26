package com.vertyll.festival.common;

/** Where a page stands in the whole list: after how many entries it begins, and how many it may have. */
public record PaginationMeta(long total, long offset, int limit) {
}
