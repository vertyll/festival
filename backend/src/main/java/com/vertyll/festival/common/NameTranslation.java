package com.vertyll.festival.common;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NameTranslation(
    @NotNull(message = MessageKeys.REQUIRED) Language language,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.NAME_MAX_LENGTH, message = MessageKeys.TOO_LONG) String name
) implements Translated {

    public NameTranslation {
        name = Texts.stripped(name);
    }
}
