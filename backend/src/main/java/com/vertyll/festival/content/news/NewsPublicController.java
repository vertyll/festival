package com.vertyll.festival.content.news;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.ListResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/news")
@RequiredArgsConstructor
class NewsPublicController {

    private final NewsService service;

    @GetMapping
    ListResponse<NewsResponse> list(
        @RequestParam(required = false) @Nullable @Min(1) @Max(100) Integer limit,
        Language language
    ) {
        return new ListResponse<>(service.findNewest(limit, language));
    }

    @GetMapping("/{id}")
    NewsResponse details(@PathVariable ObjectId id, Language language) {
        return service.findById(id, language);
    }
}
