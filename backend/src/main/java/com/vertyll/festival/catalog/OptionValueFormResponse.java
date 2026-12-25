package com.vertyll.festival.catalog;

import java.util.List;

import com.vertyll.festival.common.Language;

/** A value as a form needs it: the label in every language. */
public record OptionValueFormResponse(String code, String label, List<LabelTranslation> translations) {

    public static OptionValueFormResponse of(OptionValue value, Language language) {
        return new OptionValueFormResponse(
            value.code(),
            value.label().in(language),
            value.label().translations(LabelTranslation::new)
        );
    }
}
