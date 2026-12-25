package com.vertyll.festival.shop.order;

import java.math.BigDecimal;

/** The orders of the last days and what they brought, without those that were cancelled. */
record OrderStatisticsResponse(int days, long count, BigDecimal revenue) {
}
