package com.vertyll.festival.i18n;

import java.time.Instant;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;

@Document("translation")
record TranslationDocument(
    @Id String key,
    LocalizedText messages,
    LocalizedText defaults,
    boolean customized,
    Instant updatedAt
) {

    boolean isLocked() {
        return DefaultTranslations.isLocked(key);
    }

    /** The code fills in the same ones whatever the language, so those of both are known in each. */
    Set<String> placeholders() {
        return Arrays.stream(Language.values())
            .flatMap(language -> IcuMessages.placeholders(defaults.in(language)).stream())
            .collect(Collectors.toUnmodifiableSet());
    }

    TranslationDocument withDefaults(LocalizedText newDefaults) {
        LocalizedText refreshed = isLocked() ? newDefaults : messages.replacingDefaults(defaults, newDefaults);
        return new TranslationDocument(key, refreshed, newDefaults, !refreshed.equals(newDefaults), updatedAt);
    }

    TranslationDocument customize(LocalizedText newMessages, Instant now) {
        return new TranslationDocument(key, newMessages, defaults, !newMessages.equals(defaults), now);
    }

    TranslationDocument reset(Instant now) {
        return new TranslationDocument(key, defaults, defaults, false, now);
    }
}
