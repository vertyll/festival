package com.vertyll.festival.catalog.category;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.Reference;

record CategoryResponse(ObjectId id, String name, Language language, @Nullable Reference parent) {

    static CategoryResponse of(CategoryDocument category, CategoryTree tree, Language language) {
        return new CategoryResponse(
            category.id(),
            category.name().in(language),
            language,
            tree.parentOf(category, language)
        );
    }
}
