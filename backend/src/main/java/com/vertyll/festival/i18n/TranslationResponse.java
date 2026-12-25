package com.vertyll.festival.i18n;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import com.vertyll.festival.common.LocalizedText;

record TranslationResponse(
    String key,
    LocalizedText messages,
    LocalizedText defaults,
    List<String> customized,
    Map<String, String> outdated,
    boolean locked,
    Instant updatedAt
) {
}
