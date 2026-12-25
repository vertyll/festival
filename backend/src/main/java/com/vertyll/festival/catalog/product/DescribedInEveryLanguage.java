package com.vertyll.festival.catalog.product;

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

/** A product is described in every language or in none. */
@Documented
@Constraint(validatedBy = DescribedInEveryLanguageValidator.class)
@Target(
    {
        FIELD,
        PARAMETER,
        RECORD_COMPONENT
    }
)
@Retention(RUNTIME)
@interface DescribedInEveryLanguage {

    String message() default MessageKeys.REQUIRED;

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
