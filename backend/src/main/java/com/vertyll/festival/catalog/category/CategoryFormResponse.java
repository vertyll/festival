package com.vertyll.festival.catalog.category;

import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.NameTranslation;
import com.vertyll.festival.common.Reference;

/** A category as its form needs it: the name in every language. */
record CategoryFormResponse(
    ObjectId id,
    String name,
    Language language,
    List<NameTranslation> translations,
    @Nullable Reference parent
) {

    static CategoryFormResponse of(CategoryDocument category, CategoryTree tree, Language language) {
        return new CategoryFormResponse(
            category.id(),
            category.name().in(language),
            language,
            category.name().translations(NameTranslation::new),
            tree.parentOf(category, language)
        );
    }
}
