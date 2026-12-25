package com.vertyll.festival.catalog.product;

import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.vertyll.festival.common.MapStructConfig;
import com.vertyll.festival.common.ObjectReference;

@Mapper(config = MapStructConfig.class)
interface ProductMapper {

    @Mapping(target = "category", source = "categoryId")
    ProductAdminResponse toAdminResponse(ProductDocument document);

    ProductCardResponse toCard(ProductDocument document);

    List<ProductOptionResponse> toOptionResponses(List<ProductOption> options);

    List<ProductOption> toOptions(List<ProductRequest.Option> options);

    List<ProductVariant> toVariants(List<ProductRequest.Variant> variants);

    default @Nullable ObjectReference toReference(@Nullable ObjectId id) {
        return ObjectReference.ofNullable(id);
    }
}
