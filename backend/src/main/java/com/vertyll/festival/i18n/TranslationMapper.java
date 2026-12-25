package com.vertyll.festival.i18n;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.vertyll.festival.common.MapStructConfig;

@Mapper(config = MapStructConfig.class)
interface TranslationMapper {

    @Mapping(target = "customized", expression = "java(document.customizedLanguages())")
    @Mapping(target = "outdated", expression = "java(document.outdatedLanguages())")
    @Mapping(target = "locked", expression = "java(document.isLocked())")
    TranslationResponse toResponse(TranslationDocument document);
}
