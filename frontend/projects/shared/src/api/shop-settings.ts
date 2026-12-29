import { Money } from './money';

export interface ShopSettings {
  shipping_price: Money;
  stock_visible: boolean;
  variant_stock_visible: boolean;
  checkout_enabled: boolean;
}

export interface ShopSettingsRequest {
  shipping_price: Money;
  stock_visible: boolean;
  variant_stock_visible: boolean;
}
