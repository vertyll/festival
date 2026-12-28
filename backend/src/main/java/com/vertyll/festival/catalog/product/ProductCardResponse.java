package com.vertyll.festival.catalog.product;

import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.Money;

public record ProductCardResponse(
    ObjectId id,
    String name,
    Language language,
    Money price,
    List<String> images,
    List<ProductOptionResponse> options
) {

    static ProductCardResponse of(ProductDocument product, String currency, Language language) {
        return new ProductCardResponse(
            product.id(),
            product.name().in(language),
            language,
            new Money(product.price(), currency),
            product.images(),
            product.options().stream().map(option -> ProductOptionResponse.of(option, language)).toList()
        );
    }
}
