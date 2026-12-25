import { Message } from '../errors/api-error';
export const LANGUAGES = ['pl', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

export type LocalizedText = Readonly<Record<Language, string>>;

/** Another object, named by its id alone. */
export interface ObjectReference {
  id: string;
}

export interface Reference {
  id: string;
  name: LocalizedText;
}

export interface SessionUser {
  email: string;
  name: string;
  picture: string | null;
  administrator: boolean;
}

export interface MeResponse {
  user: SessionUser | null;
}

export interface Stage {
  id: string;
  name: LocalizedText;
}

export interface StageRequest {
  name: LocalizedText;
}

export interface Artist {
  id: string;
  name: string;
  description: LocalizedText | null;
  images: string[];
  stage: ObjectReference | null;
  concertDate: string | null;
  concertTime: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArtistDetails {
  id: string;
  name: string;
  description: LocalizedText | null;
  images: string[];
  stage: Reference | null;
  concertDate: string | null;
  concertTime: string | null;
}

export interface ArtistRequest {
  name: string;
  description: LocalizedText | null;
  images: string[];
  stage: ObjectReference | null;
  concertDate: string | null;
  concertTime: string | null;
}

export interface News {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NewsRequest {
  name: LocalizedText;
  description: LocalizedText;
  images: string[];
}

export interface Sponsor {
  id: string;
  name: string;
  link: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SponsorRequest {
  name: string;
  link: string;
  images: string[];
}

export interface Category {
  id: string;
  name: LocalizedText;
  parent: Reference | null;
}

export interface CategoryRequest {
  name: LocalizedText;
  parent: ObjectReference | null;
}

export interface OptionValue {
  code: string;
  label: LocalizedText;
}

export interface Attribute {
  id: string;
  name: LocalizedText;
  values: OptionValue[];
}

export interface AttributeRequest {
  name: LocalizedText;
  values: OptionValue[];
}

export interface ProductOption {
  code: string;
  name: LocalizedText;
  values: OptionValue[];
}

export interface ProductVariant {
  valueCodes: string[];
  stock: number;
}

export interface ProductCard {
  id: string;
  name: LocalizedText;
  price: number;
  images: string[];
}

export interface VariantAvailability {
  valueCodes: string[];
  available: boolean;
  stock: number | null;
}

export interface ProductDetails {
  id: string;
  name: LocalizedText;
  description: LocalizedText | null;
  price: number;
  images: string[];
  options: ProductOption[];
  variants: VariantAvailability[];
  totalStock: number | null;
  categoryPath: Reference[];
}

export interface AdminProduct {
  id: string;
  name: LocalizedText;
  description: LocalizedText | null;
  price: number;
  category: ObjectReference | null;
  images: string[];
  options: ProductOption[];
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  name: LocalizedText;
  description: LocalizedText | null;
  price: number;
  category: ObjectReference | null;
  images: string[];
  options: ProductOption[];
  variants: ProductVariant[];
}

export const PRODUCT_SORTS = ['NEWEST', 'PRICE_ASC', 'PRICE_DESC'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export interface ProductSearch {
  term?: string;
  ids?: string[];
  sort?: ProductSort;
  limit?: number;
}

export interface ShopSettings {
  shippingPrice: number;
  stockVisible: boolean;
  variantStockVisible: boolean;
  checkoutEnabled: boolean;
  currency: string;
}

export interface ShopSettingsRequest {
  shippingPrice: number;
  stockVisible: boolean;
  variantStockVisible: boolean;
}

export interface ShippingDetails {
  name: string;
  email: string;
  streetAddress: string;
  postalCode: string;
  city: string;
  country: string;
}

export const ORDER_STATUSES = ['AWAITING_PAYMENT', 'PAID', 'CANCELLED'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface SelectedOption {
  option: LocalizedText;
  value: LocalizedText;
}

export interface OrderLine {
  /** The product as it was named when it was ordered. */
  product: Reference;
  valueCodes: string[];
  selection: SelectedOption[];
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  status: OrderStatus;
  lines: OrderLine[];
  shipping: ShippingDetails;
  itemsTotal: number;
  shippingPrice: number;
  total: number;
  currency: string;
  createdAt: string;
}

export type SelectedOptions = Record<string, string>;

export interface OrderItemRequest {
  product: ObjectReference;
  selectedOptions: SelectedOptions;
  quantity: number;
}

export interface PlaceOrderRequest {
  shipping: ShippingDetails;
  items: OrderItemRequest[];
}

export interface UploadResponse {
  urls: string[];
}

export interface Translation {
  key: string;
  messages: LocalizedText;
  defaults: LocalizedText;
  /** The languages an administrator has worded differently from the default. */
  customized: Language[];
  /** Those of them whose default has changed since, each with the default it was written against. */
  outdated: Partial<LocalizedText>;
  /** Nobody may word it differently: it changes only with the code. */
  locked: boolean;
  updatedAt: string;
}

export interface TranslationImportResult {
  updated: number;
  unchanged: number;
}

/** What is wrong with a row of a spreadsheet, as a message of the catalogue. */
export interface RejectedTranslation extends Message {
  row: number;
  key: string;
  /** None when it concerns the whole row. */
  language: string | null;
}
