package com.vertyll.festival.i18n;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;

import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.Language;

record TranslationResponse(String key, List<Translation> translations, boolean locked, Instant updatedAt) {

    static TranslationResponse of(TranslationDocument document) {
        return new TranslationResponse(
            document.key(),
            Arrays.stream(Language.values()).map(language -> Translation.of(document, language)).toList(),
            document.isLocked(),
            document.updatedAt()
        );
    }

    /**
     * What a key says in one language.
     *
     * @param customized - whether an administrator has worded it differently from the default
     * @param overriddenDefault - the default it was written against, once there is another
     */
    record Translation(
        Language language,
        String text,
        String defaultText,
        boolean customized,
        @Nullable String overriddenDefault
    ) {

        static Translation of(TranslationDocument document, Language language) {
            return new Translation(
                language,
                document.messages().in(language),
                document.defaults().in(language),
                document.isCustomized(language),
                document.outdatedDefault(language)
            );
        }
    }
}
