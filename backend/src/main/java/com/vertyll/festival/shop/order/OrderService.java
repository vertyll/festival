package com.vertyll.festival.shop.order;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import com.vertyll.festival.catalog.product.InsufficientStockException;
import com.vertyll.festival.catalog.product.OrderableProduct;
import com.vertyll.festival.catalog.product.ProductCatalog;
import com.vertyll.festival.common.FeatureUnavailableException;
import com.vertyll.festival.common.InvalidRequestException;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.Money;
import com.vertyll.festival.common.MongoQueries;
import com.vertyll.festival.common.SearchPatterns;
import com.vertyll.festival.common.paging.CursorPage;
import com.vertyll.festival.common.paging.PageCursor;
import com.vertyll.festival.common.paging.PageRequest;
import com.vertyll.festival.settings.ShopProperties;
import com.vertyll.festival.settings.ShopSettingsService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Slf4j
@Service
@RequiredArgsConstructor
class OrderService {

    private static final String CREATED_AT = "createdAt";
    private static final String STATUS = "status";

    /** The identifier settles orders of one moment, so that none is on two pages. */
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, CREATED_AT, "id");

    private final OrderRepository repository;
    private final MongoTemplate mongo;
    private final ProductCatalog catalog;
    private final ShopSettingsService settings;
    private final ShopProperties properties;
    private final OrderMapper mapper;
    private final RequestFingerprints fingerprints;
    private final Clock clock;

    /**
     * Places an order. One sent again under its key is answered with the order it placed the first time, and takes no
     * stock again.
     */
    OrderResponse place(
        String customerId,
        PlaceOrderRequest request,
        @Nullable UUID idempotencyKey,
        Language language
    ) {
        if (idempotencyKey == null) {
            return mapper.toResponse(placeNew(customerId, request, null), language);
        }
        RepeatableRequest repeatable = new RepeatableRequest(idempotencyKey, fingerprints.of(request));
        OrderDocument order =
                placedBefore(customerId, repeatable).orElseGet(() -> placeOnce(customerId, request, repeatable));
        return mapper.toResponse(order, language);
    }

    /** Of two requests sent at once, the one that comes second may be refused because the first has its order. */
    private OrderDocument placeOnce(String customerId, PlaceOrderRequest request, RepeatableRequest repeatable) {
        try {
            return placeNew(customerId, request, repeatable);
        } catch (DuplicateKeyException | InsufficientStockException refusal) {
            return placedBefore(customerId, repeatable).orElseThrow(() -> refusal);
        }
    }

    private Optional<OrderDocument> placedBefore(String customerId, RepeatableRequest repeatable) {
        Optional<OrderDocument> order =
                repository.findByCustomerIdAndIdempotencyKey(customerId, repeatable.key().toString());
        if (order.isPresent() && !repeatable.fingerprint().equals(order.get().requestFingerprint())) {
            throw new InvalidRequestException(MessageKeys.IDEMPOTENCY_KEY_REUSED);
        }
        return order;
    }

    private OrderDocument placeNew(
        String customerId,
        PlaceOrderRequest request,
        @Nullable RepeatableRequest repeatable
    ) {
        if (!properties.checkoutEnabled()) {
            throw new FeatureUnavailableException(MessageKeys.CHECKOUT_DISABLED);
        }
        List<CartLine> cart = resolve(mergeItems(request.items()));
        List<CartLine> reserved = new ArrayList<>(cart.size());
        boolean placed = false;
        try {
            for (CartLine line : cart) {
                catalog.reserve(line.product(), line.valueCodes(), line.quantity());
                reserved.add(line);
            }
            OrderDocument order = OrderDocument.place(
                customerId,
                cart.stream().map(CartLine::toOrderLine).toList(),
                mapper.toShipping(request.shipping()),
                settings.current().shippingPrice(),
                properties.currency(),
                // As MongoDB keeps it, so that an order sent again is answered with the same moment.
                clock.instant().truncatedTo(ChronoUnit.MILLIS),
                repeatable
            );
            OrderDocument stored = repository.insert(order);
            placed = true;
            return stored;
        } finally {
            if (!placed) {
                releaseAll(reserved);
            }
        }
    }

    CursorPage<OrderResponse> findByCustomer(
        String customerId,
        @Nullable PageCursor cursor,
        int limit,
        Language language
    ) {
        Query query = query(where("customerId").is(customerId));
        return MongoQueries.page(mongo, query, PageRequest.of(cursor, limit, NEWEST_FIRST), OrderDocument.class)
            .map(order -> mapper.toResponse(order, language));
    }

    CursorPage<OrderResponse> search(OrderSearch search, @Nullable PageCursor cursor, int limit, Language language) {
        return MongoQueries
            .page(mongo, toQuery(search), PageRequest.of(cursor, limit, NEWEST_FIRST), OrderDocument.class)
            .map(order -> mapper.toResponse(order, language));
    }

    List<OrderStatisticsResponse> statistics(List<Integer> days) {
        Instant now = clock.instant();
        return days.stream().map(period -> statisticsOf(period, now)).toList();
    }

    private OrderStatisticsResponse statisticsOf(int days, Instant now) {
        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation
                .match(where(CREATED_AT).gt(now.minus(days, ChronoUnit.DAYS)).and(STATUS).ne(OrderStatus.CANCELLED)),
            Aggregation.group().count().as("count").sum("total").as("revenue")
        );
        Totals totals = mongo.aggregate(aggregation, OrderDocument.class, Totals.class).getUniqueMappedResult();
        long count = totals == null ? 0 : totals.count();
        BigDecimal revenue = totals == null ? BigDecimal.ZERO : totals.revenue();
        return new OrderStatisticsResponse(days, count, new Money(revenue, properties.currency()));
    }

    private static Query toQuery(OrderSearch search) {
        Query query = new Query();
        String term = search.term();
        if (term != null) {
            query.addCriteria(
                new Criteria()
                    .andOperator(Arrays.stream(term.strip().split("\\s+")).map(OrderService::ofBuyer).toList())
            );
        }
        if (!search.statuses().isEmpty()) {
            query.addCriteria(where(STATUS).in(search.statuses()));
        }
        return query;
    }

    /** The orders of the buyers with the word in their first name, last name or email. */
    private static Criteria ofBuyer(String word) {
        Pattern pattern = SearchPatterns.containsIgnoreCase(word);
        return new Criteria().orOperator(
            where("shipping.firstName").regex(pattern),
            where("shipping.lastName").regex(pattern),
            where("shipping.email").regex(pattern)
        );
    }

    private static Map<CartKey, Integer> mergeItems(List<PlaceOrderRequest.Item> items) {
        Map<CartKey, Integer> cart = items.stream()
            .collect(
                Collectors.toMap(
                    item -> new CartKey(item.product().id(), item.selectedOptions()),
                    PlaceOrderRequest.Item::quantity,
                    Integer::sum,
                    LinkedHashMap::new
                )
            );
        if (cart.values().stream().anyMatch(quantity -> quantity > PlaceOrderRequest.MAX_QUANTITY)) {
            throw new InvalidRequestException(
                MessageKeys.CART_QUANTITY_TOO_LARGE,
                Map.of("max", PlaceOrderRequest.MAX_QUANTITY)
            );
        }
        return cart;
    }

    private List<CartLine> resolve(Map<CartKey, Integer> cart) {
        Map<ObjectId, OrderableProduct> products =
                catalog.findOrderable(cart.keySet().stream().map(CartKey::productId).toList());
        return cart.entrySet().stream().map(entry -> {
            OrderableProduct product = products.get(entry.getKey().productId());
            if (product == null) {
                throw new InvalidRequestException(MessageKeys.CART_PRODUCT_UNAVAILABLE);
            }
            return new CartLine(product, product.valueCodesFor(entry.getKey().selectedOptions()), entry.getValue());
        }).toList();
    }

    private void releaseAll(List<CartLine> reserved) {
        for (CartLine line : reserved) {
            try {
                catalog.release(line.product().id(), line.valueCodes(), line.quantity());
            } catch (DataAccessException | IllegalStateException releaseFailure) {
                log.error(
                    "Failed to return {} units of variant {} for product {}",
                    line.quantity(),
                    line.valueCodes(),
                    line.product().id(),
                    releaseFailure
                );
            }
        }
    }

    private record Totals(long count, BigDecimal revenue) {
    }

    private record CartKey(ObjectId productId, Map<String, String> selectedOptions) {
    }

    private record CartLine(OrderableProduct product, List<String> valueCodes, int quantity) {

        OrderLine toOrderLine() {
            return OrderLine.of(product, valueCodes, quantity);
        }
    }
}
