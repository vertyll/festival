package com.vertyll.festival.common;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import org.jspecify.annotations.Nullable;

final class EveryLanguageValidator implements ConstraintValidator<EveryLanguage, List<? extends Translated>> {

    private boolean orNone;

    @Override
    public void initialize(EveryLanguage constraint) {
        orNone = constraint.orNone();
    }

    @Override
    public boolean isValid(@Nullable List<? extends Translated> translations, ConstraintValidatorContext context) {
        if (translations == null || translations.stream().anyMatch(Objects::isNull)
                || orNone && translations.isEmpty()) {
            return true;
        }
        List<Language> languages = Arrays.asList(Language.values());
        return translations.size() == languages.size()
                && translations.stream().map(Translated::language).toList().containsAll(languages);
    }
}
