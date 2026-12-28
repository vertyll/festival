package com.vertyll.festival.catalog.product;

import java.util.List;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.Money;
import com.vertyll.festival.common.Reference;
import com.vertyll.festival.settings.ShopSettings;

record ProductDetailsResponse(
    ObjectId id,
    String name,
    @Nullable String description,
    Language language,
    Money price,
    List<String> images,
    List<ProductOptionResponse> options,
    List<VariantAvailability> variants,
    @Nullable Integer totalStock,
    List<Reference> categoryPath
) {

    record VariantAvailability(List<String> valueCodes, boolean available, @Nullable Integer stock) {
    }

    static ProductDetailsResponse of(
        ProductDocument product,
        ShopSettings settings,
        List<Reference> categoryPath,
        String currency,
        Language language
    ) {
        LocalizedText description = product.description();
        List<VariantAvailability> variants = product.variants()
            .stream()
            .map(
                variant -> new VariantAvailability(
                    variant.valueCodes(),
                    variant.stock() > 0,
                    settings.variantStockVisible() ? variant.stock() : null
                )
            )
            .toList();
        return new ProductDetailsResponse(
            product.id(),
            product.name().in(language),
            description == null ? null : description.in(language),
            language,
            new Money(product.price(), currency),
            product.images(),
            product.options().stream().map(option -> ProductOptionResponse.of(option, language)).toList(),
            variants,
            settings.stockVisible() ? product.totalStock() : null,
            categoryPath
        );
    }
}
