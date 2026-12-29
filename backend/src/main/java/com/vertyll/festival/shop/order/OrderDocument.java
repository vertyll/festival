package com.vertyll.festival.shop.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import com.vertyll.festival.shop.ShippingDetails;

@Document("order")
@CompoundIndex(name = "idx_order_customer_id_created_at", def = "{'customerId': 1, 'createdAt': -1}")
@CompoundIndex(
    name = "uk_order_customer_id_idempotency_key",
    def = "{'customerId': 1, 'idempotencyKey': 1}",
    unique = true,
    partialFilter = "{'idempotencyKey': {'$exists': true}}"
)
@CompoundIndex(name = "idx_order_created_at_id", def = "{'createdAt': -1, '_id': -1}")
record OrderDocument(
    @Id ObjectId id,
    String customerId,
    OrderStatus status,
    List<OrderLine> lines,
    ShippingDetails shipping,
    BigDecimal itemsTotal,
    BigDecimal shippingPrice,
    BigDecimal total,
    String currency,
    Instant createdAt,
    @Nullable String idempotencyKey,
    @Nullable String requestFingerprint
) {

    OrderDocument {
        lines = List.copyOf(lines);
    }

    static OrderDocument place(
        String customerId,
        List<OrderLine> lines,
        ShippingDetails shipping,
        BigDecimal shippingPrice,
        String currency,
        Instant now,
        @Nullable RepeatableRequest repeatable
    ) {
        BigDecimal itemsTotal = lines.stream().map(OrderLine::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new OrderDocument(
            new ObjectId(),
            customerId,
            OrderStatus.AWAITING_PAYMENT,
            lines,
            shipping,
            itemsTotal,
            shippingPrice,
            itemsTotal.add(shippingPrice),
            currency,
            now,
            repeatable == null ? null : repeatable.key().toString(),
            repeatable == null ? null : repeatable.fingerprint()
        );
    }
}
