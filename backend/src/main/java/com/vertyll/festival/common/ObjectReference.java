package com.vertyll.festival.common;

import jakarta.validation.constraints.NotNull;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;

/**
 * Another object, named by its id alone. A request or a response points at one with an object rather than a field such
 * as
 * {@code stageId}, so more can be said of it later without another field.
 */
public record ObjectReference(@NotNull(message = MessageKeys.REQUIRED) ObjectId id) {

    public static @Nullable ObjectReference ofNullable(@Nullable ObjectId id) {
        return id == null ? null : new ObjectReference(id);
    }

    public static @Nullable ObjectId idOf(@Nullable ObjectReference reference) {
        return reference == null ? null : reference.id();
    }
}
