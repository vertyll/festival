package com.vertyll.festival.common;

import java.math.BigDecimal;

/**
 * An amount and the currency it is in, which always go together. The amount is exact, never a floating-point number.
 */
public record Money(BigDecimal amount, String currency) {
}
