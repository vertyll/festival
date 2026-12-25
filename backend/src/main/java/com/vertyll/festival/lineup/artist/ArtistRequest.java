package com.vertyll.festival.lineup.artist;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.EveryLanguage;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.ObjectReference;
import com.vertyll.festival.common.ValidationLimits;
import com.vertyll.festival.media.MediaUrl;

import com.fasterxml.jackson.annotation.JsonFormat;

record ArtistRequest(
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.NAME_MAX_LENGTH, message = MessageKeys.TOO_LONG) String name,
    @EveryLanguage(
        orNone = true
    ) List<@Valid @NotNull(message = MessageKeys.REQUIRED) DescriptionTranslation> translations,
    @Size(max = ValidationLimits.MAX_IMAGES, message = MessageKeys.TOO_MANY_IMAGES) List<@MediaUrl String> images,
    @Valid Concert concert
) {

    ArtistRequest {
        name = name.strip();
        translations = List.copyOf(translations);
        images = List.copyOf(images);
    }

    @Nullable
    LocalizedText description() {
        return translations.isEmpty() ? null : LocalizedText.of(translations, DescriptionTranslation::description);
    }

    record Concert(
        @Nullable @Valid ObjectReference stage,
        @Nullable LocalDate date,
        @Nullable @JsonFormat(pattern = "HH:mm") LocalTime time
    ) {
    }
}
