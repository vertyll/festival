package com.vertyll.festival.i18n;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.BulkOperations;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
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
    private static final String CUSTOMIZED = "customized";
    private static final String KEY = "key";

    private final TranslationRepository repository;
    private final MongoTemplate mongo;
    private final TranslationMapper mapper;
    private final ObjectMapper objectMapper;
    private final Clock clock;

    Map<String, String> messages(Language language) {
        return repository.findAll()
            .stream()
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
        return repository.findAll(Sort.by(KEY)).stream().map(mapper::toResponse).toList();
    }

    TranslationResponse update(String key, TranslationRequest request) {
        TranslationDocument current = findUnlocked(key);
        for (Language language : Language.values()) {
            requiredForms(request.messages(), language).ifPresent(forms -> {
                throw new InvalidRequestException(
                    MessageKeys.TRANSLATION_PLURAL_FORMS,
                    Map.of(LANGUAGE, language.code(), "forms", forms)
                );
            });
            Set<String> unknown = unknownPlaceholders(request.messages(), current.defaults(), language);
            if (!unknown.isEmpty()) {
                throw new InvalidRequestException(
                    MessageKeys.TRANSLATION_UNKNOWN_PLACEHOLDERS,
                    Map.of(LANGUAGE, language.code(), "placeholders", String.join(", ", unknown))
                );
            }
        }
        return mapper.toResponse(repository.save(current.customize(request.messages(), clock.instant())));
    }

    void reset(String key) {
        repository.save(findUnlocked(key).reset(clock.instant()));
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
            if (!translation.messages().equals(row.messages())) {
                changed.add(translation.customize(row.messages(), now));
            }
        }
        repository.saveAll(changed);
        return new TranslationImportResponse(changed.size(), rows.size() - changed.size());
    }

    private static Optional<String> requiredForms(LocalizedText messages, Language language) {
        return IcuMessages.requiredPluralForms(language.code(), messages.in(language));
    }

    private static Set<String> unknownPlaceholders(LocalizedText messages, LocalizedText defaults, Language language) {
        Set<String> unknown = new TreeSet<>(IcuMessages.placeholders(messages.in(language)));
        unknown.removeAll(IcuMessages.placeholders(defaults.in(language)));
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
        BulkOperations bulk = mongo.bulkOps(BulkOperations.BulkMode.UNORDERED, TranslationDocument.class);
        defaults.forEach((key, messages) -> {
            bulk.upsert(
                query(where(KEY).is(key)),
                new Update().setOnInsert("messages", messages)
                    .setOnInsert(CUSTOMIZED, false)
                    .setOnInsert("updatedAt", clock.instant())
                    .set("defaults", messages)
            );
            // A text locked since it was changed goes back to its default.
            Query followsTheDefault = DefaultTranslations.isLocked(key) ? query(where(KEY).is(key))
                    : query(where(KEY).is(key).and(CUSTOMIZED).is(false));
            bulk.updateOne(followsTheDefault, new Update().set("messages", messages).set(CUSTOMIZED, false));
        });
        bulk.execute();
        Set<String> keys = defaults.keySet();
        long removed = mongo.remove(query(where(KEY).nin(keys)), TranslationDocument.class).getDeletedCount();
        log.info("Translations synchronized: {} keys, {} stale removed", keys.size(), removed);
    }
}
