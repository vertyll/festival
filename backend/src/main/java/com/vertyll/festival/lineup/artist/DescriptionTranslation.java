package com.vertyll.festival.lineup.artist;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.Texts;
import com.vertyll.festival.common.Translated;
import com.vertyll.festival.common.ValidationLimits;

/** What is said of an artist in one language; the name is the same in each. */
record DescriptionTranslation(
    @NotNull(message = MessageKeys.REQUIRED) Language language,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.DESCRIPTION_MAX_LENGTH, message = MessageKeys.TOO_LONG) String description
) implements Translated {

    DescriptionTranslation {
        description = Texts.stripped(description);
    }
}
