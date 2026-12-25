package com.vertyll.festival.i18n;

import java.time.Instant;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.jspecify.annotations.Nullable;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.PersistenceCreator;
import org.springframework.data.mongodb.core.mapping.Document;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;

@Document("translation")
record TranslationDocument(
    @Id String key,
    LocalizedText messages,
    LocalizedText defaults,
    Map<Language, String> overriddenDefaults,
    Instant updatedAt
) {

    TranslationDocument {
        overriddenDefaults = Map.copyOf(overriddenDefaults);
    }

    TranslationDocument(String key, LocalizedText defaults, Instant updatedAt) {
        this(key, defaults, defaults, Map.of(), updatedAt);
    }

    /** A document kept before overridden defaults were starts from the present one: the earlier ones are not known. */
    @PersistenceCreator
    static TranslationDocument stored(
        String key,
        LocalizedText messages,
        LocalizedText defaults,
        @Nullable Map<Language, String> overriddenDefaults,
        Instant updatedAt
    ) {
        return new TranslationDocument(
            key,
            messages,
            defaults,
            overriddenDefaults == null ? differing(messages, defaults) : overriddenDefaults,
            updatedAt
        );
    }

    private static Map<Language, String> differing(LocalizedText messages, LocalizedText defaults) {
        return Arrays.stream(Language.values())
            .filter(language -> !messages.in(language).equals(defaults.in(language)))
            .collect(Collectors.toMap(Function.identity(), defaults::in));
    }

    boolean isLocked() {
        return DefaultTranslations.isLocked(key);
    }

    /** The code fills in the same ones whatever the language, so those of both are known in each. */
    Set<String> placeholders() {
        return Arrays.stream(Language.values())
            .flatMap(language -> IcuMessages.placeholders(defaults.in(language)).stream())
            .collect(Collectors.toUnmodifiableSet());
    }

    /** A text nobody has worded differently follows its default; one somebody has stays, against the old default. */
    TranslationDocument withDefaults(LocalizedText newDefaults) {
        Map<Language, String> kept = new EnumMap<>(Language.class);
        overriddenDefaults.forEach((language, overridden) -> {
            if (!isLocked() && !messages.in(language).equals(newDefaults.in(language))) {
                kept.put(language, overridden);
            }
        });
        LocalizedText refreshed = LocalizedText
            .from(language -> kept.containsKey(language) ? messages.in(language) : newDefaults.in(language));
        return new TranslationDocument(key, refreshed, newDefaults, kept, updatedAt);
    }

    /** Words one language; the same text again is one written against the present default. */
    TranslationDocument customize(Language language, String message, Instant now) {
        LocalizedText customized = LocalizedText.from(other -> other == language ? message : messages.in(other));
        Map<Language, String> overridden = new EnumMap<>(Language.class);
        overridden.putAll(overriddenDefaults);
        if (customized.in(language).equals(defaults.in(language))) {
            overridden.remove(language);
        } else {
            overridden.put(language, defaults.in(language));
        }
        return new TranslationDocument(key, customized, defaults, overridden, now);
    }

    TranslationDocument reset(Language language, Instant now) {
        return customize(language, defaults.in(language), now);
    }

    boolean isCustomized(Language language) {
        return overriddenDefaults.containsKey(language);
    }

    /** The default the text was written against, when it has changed since. */
    @Nullable
    String outdatedDefault(Language language) {
        String overridden = overriddenDefaults.get(language);
        return defaults.in(language).equals(overridden) ? null : overridden;
    }
}
