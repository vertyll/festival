package com.vertyll.festival.catalog;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import com.vertyll.festival.common.EveryLanguage;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.ValidationLimits;

public record OptionValueRequest(
    @NotNull(
        message = MessageKeys.REQUIRED
    ) @Pattern(regexp = ValidationLimits.CODE_PATTERN, message = MessageKeys.CODE_INVALID) String code,
    @EveryLanguage List<@Valid @NotNull(message = MessageKeys.REQUIRED) LabelTranslation> translations
) {

    public OptionValueRequest {
        translations = List.copyOf(translations);
    }

    public OptionValue toValue() {
        return new OptionValue(code, LocalizedText.of(translations, LabelTranslation::label));
    }
}
