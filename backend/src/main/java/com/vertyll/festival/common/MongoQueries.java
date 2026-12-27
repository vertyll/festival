package com.vertyll.festival.common;

import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Query;

import com.vertyll.festival.common.paging.CursorPage;
import com.vertyll.festival.common.paging.PageRequest;

public final class MongoQueries {

    private MongoQueries() {
    }

    public static Query newestFirst(@Nullable Integer limit) {
        Query query = new Query().with(Sort.by(Sort.Direction.DESC, "createdAt"));
        return limit == null ? query : query.limit(limit);
    }

    /** One page of what the query finds, in the order of the page, and how much it finds in all. */
    public static <T> CursorPage<T> page(MongoOperations mongo, Query query, PageRequest page, Class<T> type) {
        return CursorPage.<T>read(
            page,
            mongo.count(query, type),
            (from, limit) -> mongo.scroll(Query.of(query).with(page.sort()).with(from).limit(limit), type)
        );
    }
}
