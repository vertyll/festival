package com.vertyll.festival.content.news;

import java.net.URI;

import jakarta.validation.Valid;

import org.bson.types.ObjectId;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
import com.vertyll.festival.common.ListResponse;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/admin/news")
@RequiredArgsConstructor
class NewsAdminController {

    private final NewsService service;

    @GetMapping
    ListResponse<NewsResponse> list(Language language) {
        return new ListResponse<>(service.findNewest(null, language));
    }

    @GetMapping("/{id}")
    NewsFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    ResponseEntity<NewsFormResponse> create(@Valid @RequestBody NewsRequest request, Language language) {
        NewsFormResponse created = service.create(request, language);
        return ResponseEntity.created(URI.create("news/" + created.id())).body(created);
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
