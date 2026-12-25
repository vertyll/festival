package com.vertyll.festival.lineup.stage;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;

record StageResponse(ObjectId id, String name, Language language) {

    static StageResponse of(StageDocument stage, Language language) {
        return new StageResponse(stage.id(), stage.name().in(language), language);
    }
}
