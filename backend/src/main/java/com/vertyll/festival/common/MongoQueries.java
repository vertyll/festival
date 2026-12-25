package com.vertyll.festival.common;

import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.support.PageableExecutionUtils;

public final class MongoQueries {

    private MongoQueries() {
    }

    public static Query newestFirst(@Nullable Integer limit) {
        Query query = new Query().with(Sort.by(Sort.Direction.DESC, "createdAt"));
        return limit == null ? query : query.limit(limit);
    }

    /** One page of what the query finds, in the order of the page, and how much it finds in all. */
    public static <T> Page<T> page(MongoOperations mongo, Query query, Pageable pageable, Class<T> type) {
        return PageableExecutionUtils
            .getPage(mongo.find(Query.of(query).with(pageable), type), pageable, () -> mongo.count(query, type));
    }
}
