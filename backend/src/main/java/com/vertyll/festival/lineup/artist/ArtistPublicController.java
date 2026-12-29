package com.vertyll.festival.lineup.artist;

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

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Artists", description = "The artists of the festival")
@RequestMapping("/artists")
@RequiredArgsConstructor
class ArtistPublicController {

    private final ArtistService service;

    @GetMapping
    @Operation(summary = "Get the artists, the newest first")
    ListResponse<ArtistResponse> list(@RequestParam(required = false) @Nullable @Min(1) @Max(100) Integer limit) {
        return new ListResponse<>(service.findNewest(limit));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get an artist")
    ArtistDetailsResponse details(@PathVariable ObjectId id, Language language) {
        return service.details(id, language);
    }
}
