# Order placement

What happens between a cart in the browser and a stored order.

The cart lives in the browser until an order is placed. Placing one takes the products and prices from the catalog,
not from the request, and reserves the stock line by line; when a line cannot be reserved, everything reserved so far is
released and no order is written. `FESTIVAL_CHECKOUT_ENABLED` switches ordering off without hiding the shop, and the
settings an admin changes start from `application.shop.initial-settings`.

## An order sent again

An answer can be lost on its way, and the browser then cannot tell whether the order was placed. The front-end sends
`POST /orders` with an `Idempotency-Key`, a UUID it keeps until the order changes, is
placed or the page is left. The key and a hash
of the request are stored in the order itself:

- the same key with the same request is answered with the order placed the first time, again with `201`, and no stock
  is taken;
- the same key with another request is refused with `400` and `errors.order.idempotencyKeyReused`;
- without the header, every request places an order.

A key belongs to one customer, and the unique index `uk_order_customer_id_idempotency_key` keeps two requests that
arrive at once from placing two orders: the second releases what it reserved and answers with the order of the first.
When the first of them has just taken the last piece and its order is not stored yet, the second is refused with
`409`, and sending it once more finds the order. A refused order stores nothing, so it can be sent again under the
same key. A key lives as long as its order.

## Prices

An amount in the API always goes with its currency, `{ "amount": 49.99, "currency": "PLN" }`. The shop has one currency,
`application.shop.currency`, and refuses a price in another; an order keeps the one it was placed in.
