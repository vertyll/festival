package com.vertyll.festival.settings;

import java.lang.annotation.Documented;
import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import com.vertyll.festival.common.MessageKeys;

import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.ElementType.RECORD_COMPONENT;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

/** The currency of the shop, the only one it takes. */
@Documented
@Constraint(validatedBy = ShopCurrencyValidator.class)
@Target(
    {
        FIELD,
        PARAMETER,
        RECORD_COMPONENT
    }
)
@Retention(RUNTIME)
public @interface ShopCurrency {

    String message() default MessageKeys.INVALID_VALUE;

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
