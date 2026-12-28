package com.vertyll.festival.shop.order;

import com.vertyll.festival.common.Money;

/** The orders of the last days and what they brought, without those that were cancelled. */
record OrderStatisticsResponse(int days, long count, Money revenue) {
}
