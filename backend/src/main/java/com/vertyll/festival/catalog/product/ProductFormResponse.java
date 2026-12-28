package com.vertyll.festival.catalog.product;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;

import com.vertyll.festival.catalog.OptionValueFormResponse;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.Money;
import com.vertyll.festival.common.NameTranslation;
import com.vertyll.festival.common.ObjectReference;

/** A product as its form needs it: its texts in every language. */
record ProductFormResponse(
    ObjectId id,
    String name,
    @Nullable String description,
    Language language,
    List<ProductTranslation> translations,
    Money price,
    @Nullable ObjectReference category,
    List<String> images,
    List<Option> options,
    List<Variant> variants,
    Instant createdAt,
    Instant updatedAt
) {

    static ProductFormResponse of(ProductDocument product, String currency, Language language) {
        LocalizedText description = product.description();
        return new ProductFormResponse(
            product.id(),
            product.name().in(language),
            textOf(description, language),
            language,
            Arrays.stream(Language.values())
                .map(each -> new ProductTranslation(each, product.name().in(each), textOf(description, each)))
                .toList(),
            new Money(product.price(), currency),
            ObjectReference.ofNullable(product.categoryId()),
            product.images(),
            product.options().stream().map(option -> Option.of(option, language)).toList(),
            product.variants().stream().map(Variant::of).toList(),
            product.createdAt(),
            product.updatedAt()
        );
    }

    private static @Nullable String textOf(@Nullable LocalizedText text, Language language) {
        return text == null ? null : text.in(language);
    }

    record Option(String code, String name, List<NameTranslation> translations, List<OptionValueFormResponse> values) {

        static Option of(ProductOption option, Language language) {
            return new Option(
                option.code(),
                option.name().in(language),
                option.name().translations(NameTranslation::new),
                option.values().stream().map(value -> OptionValueFormResponse.of(value, language)).toList()
            );
        }
    }

    record Variant(List<String> valueCodes, int stock) {

        static Variant of(ProductVariant variant) {
            return new Variant(variant.valueCodes(), variant.stock());
        }
    }
}
