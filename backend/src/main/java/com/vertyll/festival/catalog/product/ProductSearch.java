package com.vertyll.festival.catalog.product;

import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;

record ProductSearch(@Nullable String term, List<ObjectId> ids) {

    ProductSearch {
        ids = List.copyOf(ids);
    }
}
