package com.vertyll.festival.lineup.artist;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.vertyll.festival.common.MapStructConfig;
import com.vertyll.festival.common.ObjectReference;

@Mapper(config = MapStructConfig.class)
interface ArtistMapper {

    @Mapping(target = "stage", source = "stageId")
    ArtistResponse toResponse(ArtistDocument document);

    default @Nullable ObjectReference toReference(@Nullable ObjectId id) {
        return ObjectReference.ofNullable(id);
    }
}
