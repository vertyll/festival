package com.vertyll.festival.catalog.product;

import java.io.Serial;
import java.util.Map;

import com.vertyll.festival.common.ApiException;
import com.vertyll.festival.common.ErrorCode;
import com.vertyll.festival.common.LocalizedText;

public final class InsufficientStockException extends ApiException {

    @Serial
    private static final long serialVersionUID = 1L;

    InsufficientStockException(LocalizedText productName) {
        super(ErrorCode.PRODUCT_INSUFFICIENT_STOCK, Map.of("product", productName));
    }
}
