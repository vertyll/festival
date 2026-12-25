package com.vertyll.festival.shop.order;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.vertyll.festival.common.MapStructConfig;
import com.vertyll.festival.shop.ShippingDetails;
import com.vertyll.festival.shop.ShippingDetailsRequest;

@Mapper(config = MapStructConfig.class)
interface OrderMapper {

    OrderResponse toResponse(OrderDocument document);

    @Mapping(target = "product.id", source = "productId")
    @Mapping(target = "product.name", source = "productName")
    OrderResponse.Line toLine(OrderLine line);

    ShippingDetails toShipping(ShippingDetailsRequest request);
}
