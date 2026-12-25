package com.vertyll.festival.catalog.product;

import java.util.List;

import com.vertyll.festival.catalog.OptionValueResponse;
import com.vertyll.festival.common.Language;

/** An option, its texts in the language of the product. */
record ProductOptionResponse(String code, String name, List<OptionValueResponse> values) {

    static ProductOptionResponse of(ProductOption option, Language language) {
        return new ProductOptionResponse(
            option.code(),
            option.name().in(language),
            option.values().stream().map(value -> OptionValueResponse.of(value, language)).toList()
        );
    }
}
