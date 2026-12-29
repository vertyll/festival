package com.vertyll.festival.i18n;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Map;

import org.jspecify.annotations.Nullable;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NotFoundException;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import tools.jackson.databind.ObjectMapper;

@RestController
@Tag(name = "Translations", description = "The texts of the interface")
@RequestMapping("/translations")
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
    @Operation(summary = "Get every text in one language")
    @ApiResponse(
        responseCode = "200",
        description = "The texts of the language.",
        useReturnTypeSchema = true,
        headers = {
            @Header(
                name = HttpHeaders.ETAG,
                description = "Changes with the texts.",
                schema = @Schema(type = "string")
            ),
            @Header(
                name = HttpHeaders.CACHE_CONTROL,
                description = "Always no-cache: ask each time, with If-None-Match.",
                schema = @Schema(type = "string")
            )
        }
    )
    @ApiResponse(
        responseCode = "304",
        description = "The texts are as the client has them.",
        content = {
            @Content
        }
    )
    ResponseEntity<CatalogResponse> catalog(
        @PathVariable String language,
        @RequestParam(required = false) @Nullable CatalogPart part
    ) {
        Language chosen =
                Language.fromCode(language).orElseThrow(() -> new NotFoundException(MessageKeys.LANGUAGE_NOT_FOUND));
        Map<String, String> messages = part == null ? service.messages(chosen) : service.messages(chosen, part);
        return ResponseEntity.ok()
            .cacheControl(CacheControl.noCache())
            .eTag(fingerprintOf(messages))
            .body(new CatalogResponse(chosen, messages));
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
