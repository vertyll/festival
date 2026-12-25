package com.vertyll.festival.catalog.category;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.EveryLanguage;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NameTranslation;
import com.vertyll.festival.common.ObjectReference;

record CategoryRequest(
    @EveryLanguage List<@Valid @NotNull(message = MessageKeys.REQUIRED) NameTranslation> translations,
    @Nullable @Valid ObjectReference parent
) {

    CategoryRequest {
        translations = List.copyOf(translations);
    }

    LocalizedText name() {
        return LocalizedText.of(translations, NameTranslation::name);
    }
}
