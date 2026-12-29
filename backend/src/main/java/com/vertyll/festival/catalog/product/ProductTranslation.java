package com.vertyll.festival.catalog.product;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.Texts;
import com.vertyll.festival.common.Translated;
import com.vertyll.festival.common.ValidationLimits;

record ProductTranslation(
    @NotNull(message = MessageKeys.REQUIRED) Language language,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.NAME_MAX_LENGTH, message = MessageKeys.TOO_LONG) String name,
    @Nullable @Size(max = ValidationLimits.DESCRIPTION_MAX_LENGTH, message = MessageKeys.TOO_LONG) String description
) implements Translated {

    ProductTranslation {
        name = Texts.stripped(name);
        description = description == null || description.isBlank() ? null : description.strip();
    }
}
