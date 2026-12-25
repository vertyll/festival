package com.vertyll.festival.lineup.stage;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import com.vertyll.festival.common.EveryLanguage;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NameTranslation;

record StageRequest(@EveryLanguage List<@Valid @NotNull(message = MessageKeys.REQUIRED) NameTranslation> translations) {

    StageRequest {
        translations = List.copyOf(translations);
    }

    LocalizedText name() {
        return LocalizedText.of(translations, NameTranslation::name);
    }
}
