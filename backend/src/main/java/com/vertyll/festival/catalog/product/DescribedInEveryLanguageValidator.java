package com.vertyll.festival.catalog.product;

import java.util.List;
import java.util.Objects;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import org.jspecify.annotations.Nullable;

final class DescribedInEveryLanguageValidator
    implements
    ConstraintValidator<DescribedInEveryLanguage, List<ProductTranslation>> {

    @Override
    public boolean isValid(@Nullable List<ProductTranslation> translations, ConstraintValidatorContext context) {
        if (translations == null || translations.stream().anyMatch(Objects::isNull)
                || translations.stream().allMatch(translation -> translation.description() == null)) {
            return true;
        }
        context.disableDefaultConstraintViolation();
        boolean valid = true;
        for (int i = 0; i < translations.size(); i++) {
            if (translations.get(i).description() == null) {
                valid = false;
                context.buildConstraintViolationWithTemplate(context.getDefaultConstraintMessageTemplate())
                    .addPropertyNode("description")
                    .inIterable()
                    .atIndex(i)
                    .addConstraintViolation();
            }
        }
        return valid;
    }
}
