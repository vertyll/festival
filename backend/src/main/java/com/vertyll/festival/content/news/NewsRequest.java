package com.vertyll.festival.content.news;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.vertyll.festival.common.EveryLanguage;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.ValidationLimits;
import com.vertyll.festival.media.MediaUrl;

record NewsRequest(
    @EveryLanguage List<@Valid @NotNull(message = MessageKeys.REQUIRED) NewsTranslation> translations,
    @Size(max = ValidationLimits.MAX_IMAGES, message = MessageKeys.TOO_MANY_IMAGES) List<@MediaUrl String> images
) {

    NewsRequest {
        translations = List.copyOf(translations);
        images = List.copyOf(images);
    }

    LocalizedText name() {
        return LocalizedText.of(translations, NewsTranslation::name);
    }

    LocalizedText description() {
        return LocalizedText.of(translations, NewsTranslation::description);
    }
}
