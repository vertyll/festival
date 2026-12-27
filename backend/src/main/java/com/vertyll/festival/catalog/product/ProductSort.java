package com.vertyll.festival.catalog.product;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;

import com.vertyll.festival.common.InvalidRequestException;
import com.vertyll.festival.common.MessageKeys;

/** The order of a list of products, as a client asks for it: its fields, each with {@code -} before it to descend. */
final class ProductSort {

    private static final String ID = "id";

    static final String NEWEST_FIRST = "-created_at";

    private static final Map<String, String> PROPERTIES = Map.of("created_at", "createdAt", "price", "price", "id", ID);

    private ProductSort() {
    }

    /** The order always ends in the id, which settles products alike in the rest, so that none is on two pages. */
    static Sort parse(String fields) {
        List<Sort.Order> orders = new ArrayList<>();
        Sort.Direction last = Sort.Direction.ASC;
        for (String field : fields.split(",")) {
            boolean descending = field.startsWith("-");
            String property = PROPERTIES.get(descending || field.startsWith("+") ? field.substring(1) : field);
            if (property == null) {
                throw new InvalidRequestException(MessageKeys.INVALID_VALUE);
            }
            last = descending ? Sort.Direction.DESC : Sort.Direction.ASC;
            orders.add(new Sort.Order(last, property));
        }
        return Sort.by(orders).and(Sort.by(last, ID));
    }
}
