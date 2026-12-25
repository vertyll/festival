package com.vertyll.festival.content.news;

import java.util.List;

import jakarta.validation.Valid;

import org.bson.types.ObjectId;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/news")
@RequiredArgsConstructor
class NewsAdminController {

    private final NewsService service;

    @GetMapping
    List<NewsResponse> list(Language language) {
        return service.findNewest(null, language);
    }

    @GetMapping("/{id}")
    NewsFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    NewsFormResponse create(@Valid @RequestBody NewsRequest request, Language language) {
        return service.create(request, language);
    }

    @PutMapping("/{id}")
    NewsFormResponse update(@PathVariable ObjectId id, @Valid @RequestBody NewsRequest request, Language language) {
        return service.update(id, request, language);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
