package com.vertyll.festival.catalog.product;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.data.domain.Sort;

import com.vertyll.festival.common.ApiException;
import com.vertyll.festival.common.ErrorCode;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class ProductSortTest {

    @Test
    void theOrderFollowsTheFieldsAndEndsInTheId() {
        assertThat(ProductSort.parse("price,-created_at"))
            .isEqualTo(Sort.by(Sort.Order.asc("price"), Sort.Order.desc("createdAt"), Sort.Order.desc("id")));
        assertThat(ProductSort.parse(ProductSort.NEWEST_FIRST))
            .isEqualTo(Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id")));
    }

    @ParameterizedTest
    @ValueSource(
        strings = {
            "",
            "createdAt",
            "price,,id",
            "stock"
        }
    )
    void aFieldOneMayNotSortByIsRefused(String fields) {
        assertThatExceptionOfType(ApiException.class).isThrownBy(() -> ProductSort.parse(fields))
            .withMessage(ErrorCode.INVALID_VALUE.key());
    }
}
