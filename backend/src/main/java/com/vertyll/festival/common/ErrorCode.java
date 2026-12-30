package com.vertyll.festival.common;

import org.springframework.http.HttpStatus;

/**
 * Every kind of problem the API answers with: its status and its code, the key of its text in the translations. Each is
 * described in {@code docs/problems.md}.
 */
public enum ErrorCode {

    INVALID_VALUE(HttpStatus.BAD_REQUEST, MessageKeys.INVALID_VALUE),
    INVALID_FORM(HttpStatus.BAD_REQUEST, "errors.invalidForm"),
    DUPLICATE_ENTRY(HttpStatus.CONFLICT, "errors.duplicateEntry"),
    CATEGORY_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.category.notFound"),
    CATEGORY_PARENT_NOT_FOUND(HttpStatus.BAD_REQUEST, "errors.category.parentNotFound"),
    CATEGORY_CYCLE(HttpStatus.BAD_REQUEST, "errors.category.cycle"),
    ATTRIBUTE_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.attribute.notFound"),
    PRODUCT_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.product.notFound"),
    PRODUCT_CATEGORY_NOT_FOUND(HttpStatus.BAD_REQUEST, "errors.product.categoryNotFound"),
    PRODUCT_OPTIONS_INCOMPLETE(HttpStatus.BAD_REQUEST, "errors.product.optionsIncomplete"),
    PRODUCT_OPTION_VALUE_INVALID(HttpStatus.BAD_REQUEST, "errors.product.optionValueInvalid"),
    PRODUCT_OPTION_DUPLICATED(HttpStatus.BAD_REQUEST, "errors.product.optionDuplicated"),
    OPTION_VALUE_DUPLICATED(HttpStatus.BAD_REQUEST, "errors.optionValueDuplicated"),
    PRODUCT_VARIANT_DUPLICATED(HttpStatus.BAD_REQUEST, "errors.product.variantDuplicated"),
    PRODUCT_VARIANTS_MISMATCH(HttpStatus.BAD_REQUEST, "errors.product.variantsMismatch"),
    PRODUCT_TOO_MANY_VARIANTS(HttpStatus.BAD_REQUEST, MessageKeys.PRODUCT_TOO_MANY_VARIANTS),
    PRODUCT_INSUFFICIENT_STOCK(HttpStatus.CONFLICT, "errors.product.insufficientStock"),
    ARTIST_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.artist.notFound"),
    ARTIST_STAGE_NOT_FOUND(HttpStatus.BAD_REQUEST, "errors.artist.stageNotFound"),
    STAGE_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.stage.notFound"),
    NEWS_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.news.notFound"),
    SPONSOR_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.sponsor.notFound"),
    CHECKOUT_DISABLED(HttpStatus.SERVICE_UNAVAILABLE, "errors.checkout.disabled"),
    IDEMPOTENCY_KEY_REUSED(HttpStatus.BAD_REQUEST, "errors.order.idempotencyKeyReused"),
    CART_QUANTITY_TOO_LARGE(HttpStatus.BAD_REQUEST, "errors.cart.quantityTooLarge"),
    CART_PRODUCT_UNAVAILABLE(HttpStatus.BAD_REQUEST, "errors.cart.productUnavailable"),
    MEDIA_NO_FILES(HttpStatus.BAD_REQUEST, "errors.media.noFiles"),
    MEDIA_TOO_MANY_FILES(HttpStatus.BAD_REQUEST, "errors.media.tooManyFiles"),
    MEDIA_FILE_TOO_LARGE(HttpStatus.BAD_REQUEST, "errors.media.fileTooLarge"),
    MEDIA_UNSUPPORTED_TYPE(HttpStatus.BAD_REQUEST, "errors.media.unsupportedType"),
    LANGUAGE_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.language.notFound"),
    TRANSLATION_NOT_FOUND(HttpStatus.NOT_FOUND, "errors.translation.notFound"),
    TRANSLATION_LOCKED(HttpStatus.CONFLICT, "errors.translation.locked"),
    TRANSLATION_EMPTY(HttpStatus.BAD_REQUEST, "errors.translation.emptyMessage"),
    TRANSLATION_PLURAL_FORMS(HttpStatus.BAD_REQUEST, "errors.translation.pluralForms"),
    TRANSLATION_UNKNOWN_PLACEHOLDERS(HttpStatus.BAD_REQUEST, "errors.translation.unknownPlaceholders"),
    TRANSLATION_IMPORT_REJECTED(HttpStatus.BAD_REQUEST, "errors.translation.import.rejected"),
    TRANSLATION_IMPORT_INVALID_FILE(HttpStatus.BAD_REQUEST, "errors.translation.import.invalidFile"),
    TRANSLATION_IMPORT_INVALID_HEADER(HttpStatus.BAD_REQUEST, "errors.translation.import.invalidHeader");

    private final HttpStatus status;
    private final String key;

    ErrorCode(HttpStatus status, String key) {
        this.status = status;
        this.key = key;
    }

    public HttpStatus status() {
        return status;
    }

    public String key() {
        return key;
    }
}
