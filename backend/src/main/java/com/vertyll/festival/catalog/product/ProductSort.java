package com.vertyll.festival.catalog.product;

import org.springframework.data.domain.Sort;

enum ProductSort {
    NEWEST,
    PRICE_ASC,
    PRICE_DESC;

    /** Settles products alike in the rest, so that none is on two pages. */
    private static final String ID = "id";

    Sort toSort() {
        return switch (this) {
            case NEWEST -> Sort.by(Sort.Direction.DESC, "createdAt", ID);
            case PRICE_ASC -> Sort.by(Sort.Direction.ASC, "price", ID);
            case PRICE_DESC -> Sort.by(Sort.Direction.DESC, "price", ID);
        };
    }
}
