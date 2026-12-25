package com.vertyll.festival.lineup.artist;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.Reference;

import com.fasterxml.jackson.annotation.JsonFormat;

record ArtistDetailsResponse(
    ObjectId id,
    String name,
    @Nullable String description,
    Language language,
    List<String> images,
    Concert concert
) {

    static ArtistDetailsResponse of(ArtistDocument artist, @Nullable Reference stage, Language language) {
        LocalizedText description = artist.description();
        return new ArtistDetailsResponse(
            artist.id(),
            artist.name(),
            description == null ? null : description.in(language),
            language,
            artist.images(),
            new Concert(stage, artist.concertDate(), artist.concertTime())
        );
    }

    /** Where and when an artist plays, as much of it as is known. */
    record Concert(
        @Nullable Reference stage,
        @Nullable LocalDate date,
        @Nullable @JsonFormat(pattern = "HH:mm") LocalTime time
    ) {
    }
}
