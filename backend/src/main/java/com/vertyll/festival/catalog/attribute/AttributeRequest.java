package com.vertyll.festival.catalog.attribute;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.vertyll.festival.catalog.OptionValue;
import com.vertyll.festival.catalog.OptionValueRequest;
import com.vertyll.festival.common.EveryLanguage;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NameTranslation;
import com.vertyll.festival.common.ValidationLimits;

record AttributeRequest(
    @EveryLanguage List<@Valid @NotNull(message = MessageKeys.REQUIRED) NameTranslation> translations,
    @NotEmpty(message = MessageKeys.OPTION_VALUES_REQUIRED) @Size(
        max = ValidationLimits.MAX_ATTRIBUTE_VALUES,
        message = MessageKeys.TOO_MANY_ATTRIBUTE_VALUES
    ) List<@Valid @NotNull(message = MessageKeys.REQUIRED) OptionValueRequest> values
) {

    AttributeRequest {
        translations = List.copyOf(translations);
        values = List.copyOf(values);
    }

    LocalizedText name() {
        return LocalizedText.of(translations, NameTranslation::name);
    }

    List<OptionValue> toValues() {
        return values.stream().map(OptionValueRequest::toValue).toList();
    }
}
