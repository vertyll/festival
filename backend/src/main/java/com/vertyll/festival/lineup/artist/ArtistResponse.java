package com.vertyll.festival.lineup.artist;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.ObjectReference;

import com.fasterxml.jackson.annotation.JsonFormat;

/** An artist in a list, which says nothing that has to be translated. */
record ArtistResponse(
    ObjectId id,
    String name,
    List<String> images,
    Concert concert,
    Instant createdAt,
    Instant updatedAt
) {

    static ArtistResponse of(ArtistDocument artist) {
        return new ArtistResponse(
            artist.id(),
            artist.name(),
            artist.images(),
            Concert.of(artist),
            artist.createdAt(),
            artist.updatedAt()
        );
    }

    /** Where and when an artist plays, as much of it as is known. */
    record Concert(
        @Nullable ObjectReference stage,
        @Nullable LocalDate date,
        @Nullable @JsonFormat(pattern = "HH:mm") LocalTime time
    ) {

        static Concert of(ArtistDocument artist) {
            return new Concert(
                ObjectReference.ofNullable(artist.stageId()),
                artist.concertDate(),
                artist.concertTime()
            );
        }
    }
}
