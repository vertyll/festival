import { Money } from './money';
import { ObjectReference, Reference } from './reference';

export interface ShippingDetails {
  first_name: string;
  last_name: string;
  email: string;
  street: string;
  zip: string;
  city: string;
  /** Of ISO 3166-1, two letters. */
  country_code: string;
}

export const ORDER_STATUSES = ['AWAITING_PAYMENT', 'PAID', 'CANCELLED'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface SelectedOption {
  option: string;
  value: string;
}

/** The orders of the last days and what they brought, without the cancelled ones. */
export interface OrderStatistics {
  days: number;
  count: number;
  revenue: Money;
}

export interface OrderLine {
  /** The product as it was named when it was ordered. */
  product: Reference;
  value_codes: string[];
  selection: SelectedOption[];
  unit_price: Money;
  quantity: number;
  line_total: Money;
}

export interface Order {
  id: string;
  status: OrderStatus;
  lines: OrderLine[];
  shipping: ShippingDetails;
  items_total: Money;
  shipping_price: Money;
  total: Money;
  created_at: string;
}

export type SelectedOptions = Record<string, string>;

export interface OrderItemRequest {
  product: ObjectReference;
  selected_options: SelectedOptions;
  quantity: number;
}

export interface PlaceOrderRequest {
  shipping: ShippingDetails;
  items: OrderItemRequest[];
}
