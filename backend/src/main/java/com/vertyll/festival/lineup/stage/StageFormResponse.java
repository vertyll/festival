package com.vertyll.festival.lineup.stage;

import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.NameTranslation;

/** A stage as its form needs it: the name in every language. */
record StageFormResponse(ObjectId id, String name, Language language, List<NameTranslation> translations) {

    static StageFormResponse of(StageDocument stage, Language language) {
        return new StageFormResponse(
            stage.id(),
            stage.name().in(language),
            language,
            stage.name().translations(NameTranslation::new)
        );
    }
}
