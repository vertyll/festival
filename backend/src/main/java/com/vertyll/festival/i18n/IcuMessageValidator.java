package com.vertyll.festival.i18n;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import org.jspecify.annotations.Nullable;

class IcuMessageValidator implements ConstraintValidator<IcuMessage, String> {

    @Override
    public boolean isValid(@Nullable String value, ConstraintValidatorContext context) {
        return value == null || IcuMessages.isValid(value);
    }
}
