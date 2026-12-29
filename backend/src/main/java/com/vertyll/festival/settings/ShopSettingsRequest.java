package com.vertyll.festival.settings;

import java.math.BigDecimal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.ValidationLimits;

record ShopSettingsRequest(
    @NotNull(message = MessageKeys.SHIPPING_PRICE_INVALID) @Valid ShippingPrice shippingPrice,
    @NotNull(message = MessageKeys.REQUIRED) Boolean stockVisible,
    @NotNull(message = MessageKeys.REQUIRED) Boolean variantStockVisible
) {

    record ShippingPrice(
        @NotNull(
            message = MessageKeys.SHIPPING_PRICE_INVALID
        ) @DecimalMin(value = "0.00", message = MessageKeys.SHIPPING_PRICE_INVALID) @DecimalMax(
            value = ValidationLimits.MAX_SHIPPING_PRICE,
            message = MessageKeys.TOO_LARGE
        ) @Digits(integer = 12, fraction = 2, message = MessageKeys.SHIPPING_PRICE_INVALID) BigDecimal amount,
        @NotNull(message = MessageKeys.REQUIRED) @ShopCurrency String currency
    ) {
    }
}
