package com.vertyll.festival.shop.order;

import java.util.List;

import org.jspecify.annotations.Nullable;

/** What the panel narrows the orders by: a part of the buyer's name or email, and any of the statuses. */
record OrderSearch(@Nullable String term, List<OrderStatus> statuses) {

    OrderSearch {
        statuses = List.copyOf(statuses);
    }
}
