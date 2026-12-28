package com.vertyll.festival.settings;

import com.vertyll.festival.common.Money;

record ShopSettingsResponse(
    Money shippingPrice,
    boolean stockVisible,
    boolean variantStockVisible,
    boolean checkoutEnabled
) {

    static ShopSettingsResponse of(ShopSettings settings, ShopProperties properties) {
        return new ShopSettingsResponse(
            new Money(settings.shippingPrice(), properties.currency()),
            settings.stockVisible(),
            settings.variantStockVisible(),
            properties.checkoutEnabled()
        );
    }
}
