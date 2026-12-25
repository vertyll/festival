package com.vertyll.festival.catalog.product;

import java.math.BigDecimal;
import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;

public record ProductCardResponse(
    ObjectId id,
    String name,
    Language language,
    BigDecimal price,
    List<String> images,
    List<ProductOptionResponse> options
) {

    static ProductCardResponse of(ProductDocument product, Language language) {
        return new ProductCardResponse(
            product.id(),
            product.name().in(language),
            language,
            product.price(),
            product.images(),
            product.options().stream().map(option -> ProductOptionResponse.of(option, language)).toList()
        );
    }
}
