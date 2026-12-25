package com.vertyll.festival.content.news;

import java.time.Instant;
import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;

record NewsResponse(
    ObjectId id,
    String name,
    String description,
    Language language,
    List<String> images,
    Instant createdAt,
    Instant updatedAt
) {

    static NewsResponse of(NewsDocument news, Language language) {
        return new NewsResponse(
            news.id(),
            news.name().in(language),
            news.description().in(language),
            language,
            news.images(),
            news.createdAt(),
            news.updatedAt()
        );
    }
}
