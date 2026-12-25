package com.vertyll.festival.i18n;

import java.util.Map;

import com.vertyll.festival.common.Language;

/** The texts of one language by their keys, in an object so that a field can be added without breaking a client. */
record CatalogResponse(Language language, Map<String, String> entries) {
}
