package com.vertyll.festival.catalog.attribute;

import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.catalog.OptionValueFormResponse;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.NameTranslation;

/** An attribute as its form needs it: its texts in every language. */
record AttributeFormResponse(
    ObjectId id,
    String name,
    Language language,
    List<NameTranslation> translations,
    List<OptionValueFormResponse> values
) {

    static AttributeFormResponse of(AttributeDocument attribute, Language language) {
        return new AttributeFormResponse(
            attribute.id(),
            attribute.name().in(language),
            language,
            attribute.name().translations(NameTranslation::new),
            attribute.values().stream().map(value -> OptionValueFormResponse.of(value, language)).toList()
        );
    }
}
