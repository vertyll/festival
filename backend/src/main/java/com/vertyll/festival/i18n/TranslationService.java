package com.vertyll.festival.i18n;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;

import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.vertyll.festival.common.ConflictException;
import com.vertyll.festival.common.InvalidRequestException;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NotFoundException;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import tools.jackson.databind.ObjectMapper;

import static java.util.Objects.requireNonNull;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Slf4j
@Service
@RequiredArgsConstructor
class TranslationService implements SmartInitializingSingleton {

    private static final String LANGUAGE = "language";
    private static final String KEY = "key";

    private final TranslationRepository repository;
    private final MongoTemplate mongo;
    private final ObjectMapper objectMapper;
    private final Clock clock;

    Map<String, String> messages(Language language) {
        return messages(language, _ -> true);
    }

    Map<String, String> messages(Language language, CatalogPart part) {
        return messages(language, part::shows);
    }

    private Map<String, String> messages(Language language, Predicate<String> chosen) {
        return repository.findAll()
            .stream()
            .filter(translation -> chosen.test(translation.key()) && translation.messages().has(language))
            .collect(
                Collectors.toMap(
                    TranslationDocument::key,
                    translation -> translation.messages().in(language),
                    (first, _) -> first,
                    TreeMap::new
                )
            );
    }

    List<TranslationResponse> findAll() {
        return repository.findAll(Sort.by(KEY)).stream().map(TranslationResponse::of).toList();
    }

    /** Words the text of one language; an empty one is not kept, since a text is given up by resetting it. */
    TranslationResponse customize(String key, Language language, String message) {
        TranslationDocument current = findUnlocked(key);
        if (message.isBlank()) {
            throw new InvalidRequestException(MessageKeys.TRANSLATION_EMPTY, Map.of(LANGUAGE, language.code()));
        }
        IcuMessages.requiredPluralForms(language.code(), message).ifPresent(forms -> {
            throw new InvalidRequestException(
                MessageKeys.TRANSLATION_PLURAL_FORMS,
                Map.of(LANGUAGE, language.code(), "forms", forms)
            );
        });
        Set<String> unknown = unknownPlaceholders(message, current);
        if (!unknown.isEmpty()) {
            throw new InvalidRequestException(
                MessageKeys.TRANSLATION_UNKNOWN_PLACEHOLDERS,
                Map.of(LANGUAGE, language.code(), "placeholders", String.join(", ", unknown))
            );
        }
        return TranslationResponse.of(repository.save(current.customize(language, message, clock.instant())));
    }

    TranslationResponse reset(String key, Language language) {
        return TranslationResponse.of(repository.save(findUnlocked(key).reset(language, clock.instant())));
    }

    byte[] exportSpreadsheet() {
        return TranslationSpreadsheet.write(repository.findAll(Sort.by(KEY)));
    }

    TranslationImportResponse importSpreadsheet(MultipartFile file) {
        List<TranslationRow> rows = TranslationSpreadsheet.read(inputStream(file));
        Map<String, TranslationDocument> current =
                repository.findAll().stream().collect(Collectors.toMap(TranslationDocument::key, Function.identity()));
        List<RejectedTranslation> rejections = TranslationImportCheck.rejections(rows, current);
        if (!rejections.isEmpty()) {
            throw new InvalidRequestException(
                MessageKeys.TRANSLATION_IMPORT_REJECTED,
                Map.of("count", rejections.size(), "rejections", rejections)
            );
        }
        List<TranslationDocument> changed = new ArrayList<>();
        Instant now = clock.instant();
        for (TranslationRow row : rows) {
            TranslationDocument translation = requireNonNull(current.get(row.key()));
            TranslationDocument imported = withMessages(translation, row.messages(), now);
            if (!imported.equals(translation)) {
                changed.add(imported);
            }
        }
        repository.saveAll(changed);
        return new TranslationImportResponse(changed.size(), rows.size() - changed.size());
    }

    /** Only the texts that differ are worded anew, so an outdated one is not taken for one kept on purpose. */
    private static TranslationDocument withMessages(
        TranslationDocument translation,
        LocalizedText messages,
        Instant now
    ) {
        TranslationDocument imported = translation;
        for (Language language : Language.values()) {
            if (!messages.in(language).equals(translation.messages().in(language))) {
                imported = imported.customize(language, messages.in(language), now);
            }
        }
        return imported;
    }

    private static Set<String> unknownPlaceholders(String message, TranslationDocument translation) {
        Set<String> unknown = new TreeSet<>(IcuMessages.placeholders(message));
        unknown.removeAll(translation.placeholders());
        return unknown;
    }

    private static InputStream inputStream(MultipartFile file) {
        try {
            return file.getInputStream();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private TranslationDocument findUnlocked(String key) {
        TranslationDocument translation =
                repository.findById(key).orElseThrow(() -> new NotFoundException(MessageKeys.TRANSLATION_NOT_FOUND));
        if (translation.isLocked()) {
            throw new ConflictException(MessageKeys.TRANSLATION_LOCKED);
        }
        return translation;
    }

    @Override
    public void afterSingletonsInstantiated() {
        Map<String, LocalizedText> defaults = DefaultTranslations.load(objectMapper);
        Map<String, TranslationDocument> existing =
                repository.findAll().stream().collect(Collectors.toMap(TranslationDocument::key, Function.identity()));
        List<TranslationDocument> changed = new ArrayList<>();
        defaults.forEach((key, messages) -> {
            TranslationDocument current = existing.get(key);
            TranslationDocument refreshed = current == null ? new TranslationDocument(key, messages, clock.instant())
                    : current.withDefaults(messages);
            if (!refreshed.equals(current)) {
                changed.add(refreshed);
            }
        });
        repository.saveAll(changed);
        Set<String> keys = defaults.keySet();
        long removed = mongo.remove(query(where(KEY).nin(keys)), TranslationDocument.class).getDeletedCount();
        log.info("Translations synchronized: {} keys, {} stale removed", keys.size(), removed);
    }
}
