package com.vertyll.festival.content.news;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.Texts;
import com.vertyll.festival.common.Translated;
import com.vertyll.festival.common.ValidationLimits;

record NewsTranslation(
    @NotNull(message = MessageKeys.REQUIRED) Language language,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.NAME_MAX_LENGTH, message = MessageKeys.TOO_LONG) String name,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.DESCRIPTION_MAX_LENGTH, message = MessageKeys.TOO_LONG) String description
) implements Translated {

    NewsTranslation {
        name = Texts.stripped(name);
        description = Texts.stripped(description);
    }
}
