package com.vertyll.festival.catalog;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.Texts;
import com.vertyll.festival.common.Translated;
import com.vertyll.festival.common.ValidationLimits;

public record LabelTranslation(
    @NotNull(message = MessageKeys.REQUIRED) Language language,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.ATTRIBUTE_VALUE_MAX_LENGTH, message = MessageKeys.TOO_LONG) String label
) implements Translated {

    public LabelTranslation {
        label = Texts.stripped(label);
    }
}
