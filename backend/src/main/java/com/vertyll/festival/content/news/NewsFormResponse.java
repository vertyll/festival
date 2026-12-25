package com.vertyll.festival.content.news;

import java.time.Instant;
import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;

/** News as its form needs it: its texts in every language. */
record NewsFormResponse(
    ObjectId id,
    String name,
    String description,
    Language language,
    List<NewsTranslation> translations,
    List<String> images,
    Instant createdAt,
    Instant updatedAt
) {

    static NewsFormResponse of(NewsDocument news, Language language) {
        return new NewsFormResponse(
            news.id(),
            news.name().in(language),
            news.description().in(language),
            language,
            news.name().translations((each, name) -> new NewsTranslation(each, name, news.description().in(each))),
            news.images(),
            news.createdAt(),
            news.updatedAt()
        );
    }
}
