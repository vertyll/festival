package com.vertyll.festival.shop.order;

import java.math.BigDecimal;

import org.mapstruct.Context;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.vertyll.festival.catalog.product.SelectedOption;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MapStructConfig;
import com.vertyll.festival.common.Money;
import com.vertyll.festival.common.Reference;
import com.vertyll.festival.shop.ShippingDetails;
import com.vertyll.festival.shop.ShippingDetailsRequest;

@Mapper(config = MapStructConfig.class, imports = Reference.class)
interface OrderMapper {

    default OrderResponse toResponse(OrderDocument document, Language language) {
        return toResponse(document, document.currency(), language);
    }

    OrderResponse toResponse(OrderDocument document, @Context String currency, @Context Language language);

    @Mapping(target = "product", expression = "java(Reference.of(line.productId(), line.productName(), language))")
    OrderResponse.Line toLine(OrderLine line, @Context String currency, @Context Language language);

    @Mapping(target = "language", expression = "java(language)")
    OrderResponse.SelectedOption toSelectedOption(SelectedOption selected, @Context Language language);

    default Money toMoney(BigDecimal amount, @Context String currency) {
        return new Money(amount, currency);
    }

    default String toText(LocalizedText text, @Context Language language) {
        return text.in(language);
    }

    ShippingDetails toShipping(ShippingDetailsRequest request);
}
