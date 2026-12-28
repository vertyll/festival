package com.vertyll.festival.settings;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import org.jspecify.annotations.Nullable;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
final class ShopCurrencyValidator implements ConstraintValidator<ShopCurrency, String> {

    private final ShopProperties properties;

    @Override
    public boolean isValid(@Nullable String currency, ConstraintValidatorContext context) {
        return currency == null || currency.equals(properties.currency());
    }
}
