package com.vertyll.festival.content.news;

import java.time.Clock;
import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.MongoQueries;
import com.vertyll.festival.common.NotFoundException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
class NewsService {

    private final NewsRepository repository;
    private final MongoTemplate mongo;
    private final Clock clock;

    List<NewsResponse> findNewest(@Nullable Integer limit, Language language) {
        return mongo.find(MongoQueries.newestFirst(limit), NewsDocument.class)
            .stream()
            .map(news -> NewsResponse.of(news, language))
            .toList();
    }

    NewsResponse findById(ObjectId id, Language language) {
        return NewsResponse.of(get(id), language);
    }

    NewsFormResponse findForForm(ObjectId id, Language language) {
        return NewsFormResponse.of(get(id), language);
    }

    NewsFormResponse create(NewsRequest request, Language language) {
        return NewsFormResponse.of(repository.insert(NewsDocument.create(request, clock.instant())), language);
    }

    NewsFormResponse update(ObjectId id, NewsRequest request, Language language) {
        return NewsFormResponse.of(repository.save(get(id).update(request, clock.instant())), language);
    }

    void delete(ObjectId id) {
        repository.delete(get(id));
    }

    private NewsDocument get(ObjectId id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException(MessageKeys.NEWS_NOT_FOUND));
    }
}
