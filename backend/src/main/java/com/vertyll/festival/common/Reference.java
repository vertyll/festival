package com.vertyll.festival.common;

import org.bson.types.ObjectId;

/** Another object with its name, in the language the reader asked for. */
public record Reference(ObjectId id, String name, Language language) {

    public static Reference of(ObjectId id, LocalizedText name, Language language) {
        return new Reference(id, name.in(language), language);
    }
}
