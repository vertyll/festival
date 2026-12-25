package com.vertyll.festival.i18n;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Map;

import org.jspecify.annotations.Nullable;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.InvalidRequestException;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NotFoundException;

import lombok.RequiredArgsConstructor;
import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/translations")
@RequiredArgsConstructor
class TranslationPublicController {

    private final TranslationService service;
    private final ObjectMapper objectMapper;

    /**
     * A browser asks each time whether the texts have changed, so that a changed one is not shown as it was.
     *
     * @param part the application that asks, which gets its own texts and the shared ones; without it, every text
     */
    @GetMapping("/{language}")
    ResponseEntity<CatalogResponse> catalog(
        @PathVariable String language,
        @RequestParam(required = false) @Nullable String part
    ) {
        Language chosen =
                Language.fromCode(language).orElseThrow(() -> new NotFoundException(MessageKeys.LANGUAGE_NOT_FOUND));
        Map<String, String> messages = part == null ? service.messages(chosen) : service.messages(chosen, partOf(part));
        return ResponseEntity.ok()
            .cacheControl(CacheControl.noCache())
            .eTag(fingerprintOf(messages))
            .body(new CatalogResponse(chosen, messages));
    }

    private static CatalogPart partOf(String code) {
        return CatalogPart.fromCode(code)
            .orElseThrow(() -> new InvalidRequestException(MessageKeys.INVALID_VALUE, Map.of()));
    }

    private String fingerprintOf(Map<String, String> messages) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(objectMapper.writeValueAsBytes(messages));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Every Java platform has SHA-256", e);
        }
    }
}
