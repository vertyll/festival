package com.vertyll.festival.common;

import java.util.Arrays;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;

public record LocalizedText(String pl, String en) {

    public LocalizedText {
        pl = pl.strip();
        en = en.strip();
    }

    public static LocalizedText from(Function<Language, String> text) {
        return new LocalizedText(text.apply(Language.PL), text.apply(Language.EN));
    }

    public String in(Language language) {
        return switch (language) {
            case PL -> pl;
            case EN -> en;
        };
    }

    public boolean has(Language language) {
        return !in(language).isEmpty();
    }

    /** The text as a form sends it, a translation for each language. */
    public static <T extends Translated> LocalizedText of(List<T> translations, Function<T, String> text) {
        return from(
            language -> translations.stream()
                .filter(translation -> translation.language() == language)
                .findFirst()
                .map(text)
                .orElseThrow(() -> new IllegalStateException("There is no translation to " + language.code()))
        );
    }

    /** The text as a form gets it. */
    public <T extends Translated> List<T> translations(BiFunction<Language, String, T> translation) {
        return Arrays.stream(Language.values()).map(language -> translation.apply(language, in(language))).toList();
    }

    public static List<String> fieldPaths(String field) {
        return Arrays.stream(Language.values()).map(language -> fieldPath(field, language)).toList();
    }

    public static String fieldPath(String field, Language language) {
        return field + "." + language.code();
    }
}
