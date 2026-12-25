package com.vertyll.festival.catalog.attribute;

import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.catalog.OptionValueResponse;
import com.vertyll.festival.common.Language;

record AttributeResponse(ObjectId id, String name, Language language, List<OptionValueResponse> values) {

    static AttributeResponse of(AttributeDocument attribute, Language language) {
        return new AttributeResponse(
            attribute.id(),
            attribute.name().in(language),
            language,
            attribute.values().stream().map(value -> OptionValueResponse.of(value, language)).toList()
        );
    }
}
