package com.vertyll.festival.catalog.product;

import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.Money;

/** A product in the list of the admin panel. */
record ProductAdminResponse(
    ObjectId id,
    String name,
    Language language,
    Money price,
    List<String> images,
    int totalStock
) {

    static ProductAdminResponse of(ProductDocument product, String currency, Language language) {
        return new ProductAdminResponse(
            product.id(),
            product.name().in(language),
            language,
            new Money(product.price(), currency),
            product.images(),
            product.totalStock()
        );
    }
}
