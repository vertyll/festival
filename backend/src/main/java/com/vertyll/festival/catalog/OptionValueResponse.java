package com.vertyll.festival.catalog;

import com.vertyll.festival.common.Language;

/** A value, its label in the language of the thing it belongs to. */
public record OptionValueResponse(String code, String label) {

    public static OptionValueResponse of(OptionValue value, Language language) {
        return new OptionValueResponse(value.code(), value.label().in(language));
    }
}
