package com.vertyll.festival.lineup.artist;

import java.time.Instant;
import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.LocalizedText;

/** An artist as its form needs it: the description in every language, or in none. */
record ArtistFormResponse(
    ObjectId id,
    String name,
    List<DescriptionTranslation> translations,
    List<String> images,
    ArtistResponse.Concert concert,
    Instant createdAt,
    Instant updatedAt
) {

    static ArtistFormResponse of(ArtistDocument artist) {
        LocalizedText description = artist.description();
        return new ArtistFormResponse(
            artist.id(),
            artist.name(),
            description == null ? List.of() : description.translations(DescriptionTranslation::new),
            artist.images(),
            ArtistResponse.Concert.of(artist),
            artist.createdAt(),
            artist.updatedAt()
        );
    }
}
