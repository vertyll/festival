package com.vertyll.festival.catalog.product;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import org.jspecify.annotations.Nullable;

import com.vertyll.festival.catalog.OptionValueRequest;
import com.vertyll.festival.common.EveryLanguage;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NameTranslation;
import com.vertyll.festival.common.ObjectReference;
import com.vertyll.festival.common.ValidationLimits;
import com.vertyll.festival.media.MediaUrl;
import com.vertyll.festival.settings.ShopCurrency;

record ProductRequest(
    @EveryLanguage @DescribedInEveryLanguage List<@Valid @NotNull(
        message = MessageKeys.REQUIRED
    ) ProductTranslation> translations,
    @NotNull(message = MessageKeys.PRICE_INVALID) @Valid Price price,
    @Nullable @Valid ObjectReference category,
    @Size(max = ValidationLimits.MAX_IMAGES, message = MessageKeys.TOO_MANY_IMAGES) List<@MediaUrl String> images,
    @Size(
        max = ValidationLimits.MAX_PRODUCT_OPTIONS,
        message = MessageKeys.TOO_MANY_PRODUCT_OPTIONS
    ) List<@Valid @NotNull(message = MessageKeys.REQUIRED) Option> options,
    @NotEmpty(message = MessageKeys.VARIANTS_REQUIRED) @Size(
        max = ProductVariants.MAX_VARIANTS,
        message = MessageKeys.PRODUCT_TOO_MANY_VARIANTS
    ) List<@Valid @NotNull(message = MessageKeys.REQUIRED) Variant> variants
) {

    ProductRequest {
        translations = List.copyOf(translations);
        images = List.copyOf(images);
        options = List.copyOf(options);
        variants = List.copyOf(variants);
    }

    LocalizedText name() {
        return LocalizedText.of(translations, ProductTranslation::name);
    }

    @Nullable
    LocalizedText description() {
        boolean described = translations.stream().allMatch(translation -> translation.description() != null);
        return described
                ? LocalizedText.of(translations, translation -> Objects.requireNonNull(translation.description()))
                : null;
    }

    List<ProductOption> toOptions() {
        return options.stream().map(Option::toOption).toList();
    }

    List<ProductVariant> toVariants() {
        return variants.stream().map(Variant::toVariant).toList();
    }

    record Price(
        @NotNull(
            message = MessageKeys.PRICE_INVALID
        ) @DecimalMin(value = "0.01", message = MessageKeys.PRICE_INVALID) @DecimalMax(
            value = ValidationLimits.MAX_PRICE,
            message = MessageKeys.TOO_LARGE
        ) @Digits(integer = 12, fraction = 2, message = MessageKeys.PRICE_INVALID) BigDecimal amount,
        @NotNull(message = MessageKeys.REQUIRED) @ShopCurrency String currency
    ) {
    }

    record Option(
        @NotNull(
            message = MessageKeys.REQUIRED
        ) @Pattern(regexp = ValidationLimits.CODE_PATTERN, message = MessageKeys.CODE_INVALID) String code,
        @EveryLanguage List<@Valid @NotNull(message = MessageKeys.REQUIRED) NameTranslation> translations,
        @NotEmpty(message = MessageKeys.OPTION_VALUES_REQUIRED) @Size(
            max = ValidationLimits.MAX_OPTION_VALUES,
            message = MessageKeys.TOO_MANY_OPTION_VALUES
        ) List<@Valid @NotNull(message = MessageKeys.REQUIRED) OptionValueRequest> values
    ) {

        Option {
            translations = List.copyOf(translations);
            values = List.copyOf(values);
        }

        ProductOption toOption() {
            return new ProductOption(
                code,
                LocalizedText.of(translations, NameTranslation::name),
                values.stream().map(OptionValueRequest::toValue).toList()
            );
        }
    }

    record Variant(
        @Size(
            max = ValidationLimits.MAX_PRODUCT_OPTIONS,
            message = MessageKeys.TOO_MANY_PRODUCT_OPTIONS
        ) List<@NotNull(
            message = MessageKeys.REQUIRED
        ) @Pattern(regexp = ValidationLimits.CODE_PATTERN, message = MessageKeys.CODE_INVALID) String> valueCodes,
        @PositiveOrZero(
            message = MessageKeys.STOCK_INVALID
        ) @Max(value = ValidationLimits.MAX_STOCK, message = MessageKeys.TOO_LARGE) int stock
    ) {

        Variant {
            valueCodes = List.copyOf(valueCodes);
        }

        ProductVariant toVariant() {
            return new ProductVariant(valueCodes, stock);
        }
    }
}
