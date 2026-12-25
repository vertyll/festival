package com.vertyll.festival.i18n;

import java.util.Arrays;
import java.util.Optional;

/** The texts only one of the applications shows; the rest of the catalog is shared by both. */
enum CatalogPart {
    PAGE("page"),
    ADMIN("admin");

    private final String code;

    CatalogPart(String code) {
        this.code = code;
    }

    static Optional<CatalogPart> fromCode(String code) {
        return Arrays.stream(values()).filter(part -> part.code.equals(code)).findFirst();
    }

    /** Whether an application of this part shows the text: its own, or a shared one. */
    boolean shows(String key) {
        return Arrays.stream(values()).noneMatch(part -> part != this && key.startsWith(part.code + "."));
    }
}
