package com.vertyll.festival.catalog.product;

import java.math.BigDecimal;
import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;

/** A product in the list of the admin panel. */
record ProductAdminResponse(
    ObjectId id,
    String name,
    Language language,
    BigDecimal price,
    List<String> images,
    int totalStock
) {

    static ProductAdminResponse of(ProductDocument product, Language language) {
        return new ProductAdminResponse(
            product.id(),
            product.name().in(language),
            language,
            product.price(),
            product.images(),
            product.totalStock()
        );
    }
}
