package com.vertyll.festival.i18n;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.ValidationLimits;

record TranslationRequest(
    @NotNull(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.DESCRIPTION_MAX_LENGTH, message = MessageKeys.TOO_LONG) @IcuMessage String text
) {
}
