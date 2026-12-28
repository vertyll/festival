package com.vertyll.festival.shop.order;

import java.time.Instant;
import java.util.List;

import org.bson.types.ObjectId;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.Money;
import com.vertyll.festival.common.Reference;
import com.vertyll.festival.shop.ShippingDetailsResponse;

record OrderResponse(
    ObjectId id,
    OrderStatus status,
    List<Line> lines,
    ShippingDetailsResponse shipping,
    Money itemsTotal,
    Money shippingPrice,
    Money total,
    Instant createdAt
) {

    record Line(
        Reference product,
        List<String> valueCodes,
        List<SelectedOption> selection,
        Money unitPrice,
        int quantity,
        Money lineTotal
    ) {
    }

    record SelectedOption(String option, String value, Language language) {
    }
}
