package com.vertyll.festival.i18n;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.regex.Pattern;

import org.springframework.core.io.ClassPathResource;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import static java.util.Objects.requireNonNull;

final class DefaultTranslations {

    private static final Pattern KEY_SEGMENT = Pattern.compile("\\w+");
    private static final TypeReference<Map<String, String>> MESSAGES = new TypeReference<>() {
    };

    /** The terms, the policies and their dates, whose wording changes only in the code. */
    private static final String LEGAL_TEXTS = "legal.";

    private DefaultTranslations() {
    }

    /** Whether nobody may word the text differently, not even an administrator. */
    static boolean isLocked(String key) {
        return key.startsWith(LEGAL_TEXTS);
    }

    static Map<String, LocalizedText> load(ObjectMapper mapper) {
        Map<Language, Map<String, String>> byLanguage = new EnumMap<>(Language.class);
        Set<String> keys = new TreeSet<>();
        for (Language language : Language.values()) {
            Map<String, String> messages = read(mapper, language);
            byLanguage.put(language, messages);
            keys.addAll(messages.keySet());
        }
        requireValidKeys(keys);
        Map<String, LocalizedText> translations = new TreeMap<>();
        for (String key : keys) {
            translations.put(key, localized(key, byLanguage));
        }
        return translations;
    }

    private static Map<String, String> read(ObjectMapper mapper, Language language) {
        ClassPathResource resource = new ClassPathResource("i18n/" + language.code() + ".json");
        try (InputStream input = resource.getInputStream()) {
            return mapper.readValue(input, MESSAGES);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to load " + resource.getPath(), e);
        }
    }

    private static boolean isValidKey(String key) {
        return Arrays.stream(key.split("\\.", -1)).allMatch(segment -> KEY_SEGMENT.matcher(segment).matches());
    }

    private static void requireValidKeys(Set<String> keys) {
        List<String> malformed = keys.stream().filter(key -> !isValidKey(key)).toList();
        if (!malformed.isEmpty()) {
            throw new IllegalStateException("Malformed translation keys: " + malformed);
        }
        List<String> prefixes =
                keys.stream().filter(key -> keys.stream().anyMatch(other -> other.startsWith(key + "."))).toList();
        if (!prefixes.isEmpty()) {
            throw new IllegalStateException("Translation keys that are prefixes of other keys: " + prefixes);
        }
    }

    private static LocalizedText localized(String key, Map<Language, Map<String, String>> byLanguage) {
        LocalizedText text =
                LocalizedText.from(language -> requireNonNull(byLanguage.get(language)).getOrDefault(key, ""));
        if (Arrays.stream(Language.values()).noneMatch(text::has)) {
            throw new IllegalStateException("No text for " + key);
        }
        for (Language language : Language.values()) {
            if (!IcuMessages.isValid(text.in(language))
                    || IcuMessages.requiredPluralForms(language.code(), text.in(language)).isPresent()) {
                throw new IllegalStateException(
                    "Invalid ICU message " + key + " (" + language.code() + "): " + text.in(language)
                );
            }
        }
        return text;
    }
}
