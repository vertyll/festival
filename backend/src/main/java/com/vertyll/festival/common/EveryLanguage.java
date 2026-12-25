package com.vertyll.festival.common;

import java.lang.annotation.Documented;
import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.ElementType.RECORD_COMPONENT;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

/** Every language the application has, each once. */
@Documented
@Constraint(validatedBy = EveryLanguageValidator.class)
@Target(
    {
        FIELD,
        PARAMETER,
        RECORD_COMPONENT
    }
)
@Retention(RUNTIME)
public @interface EveryLanguage {

    /** Whether there may be no text at all. */
    boolean orNone() default false;

    String message() default MessageKeys.EVERY_LANGUAGE;

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
