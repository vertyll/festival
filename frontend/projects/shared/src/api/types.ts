import { Message } from '../errors/api-error';
export const LANGUAGES = ['pl', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

/** What a thing says in one language; a form gets and sends one of these for every language, a reader none. */
export interface Translated {
  language: Language;
}

export interface NameTranslation extends Translated {
  name: string;
}

export interface LabelTranslation extends Translated {
  label: string;
}

/** Another object, named by its id alone. */
export interface ObjectReference {
  id: string;
}

/** Another object with its name, in the language it was asked for in. */
export interface Reference {
  id: string;
  name: string;
  language: Language;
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
  name: string;
  language: Language;
}

export interface StageForm extends Stage {
  translations: NameTranslation[];
}

export interface StageRequest {
  translations: NameTranslation[];
}

/** Where and when an artist plays, as much of it as is known. */
export interface Concert<Place> {
  stage: Place | null;
  date: string | null;
  time: string | null;
}

export interface Artist {
  id: string;
  name: string;
  images: string[];
  concert: Concert<ObjectReference>;
  createdAt: string;
  updatedAt: string;
}

export interface DescriptionTranslation extends Translated {
  description: string;
}

export interface ArtistForm extends Artist {
  /** None, or one for every language. */
  translations: DescriptionTranslation[];
}

export interface ArtistDetails {
  id: string;
  name: string;
  description: string | null;
  language: Language;
  images: string[];
  concert: Concert<Reference>;
}

export interface ArtistRequest {
  name: string;
  translations: DescriptionTranslation[];
  images: string[];
  concert: Concert<ObjectReference>;
}

export interface News {
  id: string;
  name: string;
  description: string;
  language: Language;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NewsTranslation extends Translated {
  name: string;
  description: string;
}

export interface NewsForm extends News {
  translations: NewsTranslation[];
}

export interface NewsRequest {
  translations: NewsTranslation[];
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
  name: string;
  language: Language;
  parent: Reference | null;
}

export interface CategoryForm extends Category {
  translations: NameTranslation[];
}

export interface CategoryRequest {
  translations: NameTranslation[];
  parent: ObjectReference | null;
}

export interface OptionValue {
  code: string;
  label: string;
}

export interface OptionValueForm extends OptionValue {
  translations: LabelTranslation[];
}

export interface OptionValueRequest {
  code: string;
  translations: LabelTranslation[];
}

export interface Attribute {
  id: string;
  name: string;
  language: Language;
  values: OptionValue[];
}

export interface AttributeForm extends Attribute {
  translations: NameTranslation[];
  values: OptionValueForm[];
}

export interface AttributeRequest {
  translations: NameTranslation[];
  values: OptionValueRequest[];
}

/** What a buyer chooses of a product, its texts in the language of the product. */
export interface ProductOption {
  code: string;
  name: string;
  values: OptionValue[];
}

export interface ProductOptionForm extends ProductOption {
  translations: NameTranslation[];
  values: OptionValueForm[];
}

export interface ProductOptionRequest {
  code: string;
  translations: NameTranslation[];
  values: OptionValueRequest[];
}

export interface ProductVariant {
  valueCodes: string[];
  stock: number;
}

export interface ProductCard {
  id: string;
  name: string;
  language: Language;
  price: number;
  images: string[];
  options: ProductOption[];
}

export interface VariantAvailability {
  valueCodes: string[];
  available: boolean;
  stock: number | null;
}

export interface ProductDetails {
  id: string;
  name: string;
  description: string | null;
  language: Language;
  price: number;
  images: string[];
  options: ProductOption[];
  variants: VariantAvailability[];
  totalStock: number | null;
  categoryPath: Reference[];
}

export interface AdminProduct {
  id: string;
  name: string;
  language: Language;
  price: number;
  images: string[];
  totalStock: number;
}

export interface ProductTranslation extends Translated {
  name: string;
  /** In every language or in none. */
  description: string | null;
}

export interface ProductForm {
  id: string;
  name: string;
  description: string | null;
  language: Language;
  translations: ProductTranslation[];
  price: number;
  category: ObjectReference | null;
  images: string[];
  options: ProductOptionForm[];
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  translations: ProductTranslation[];
  price: number;
  category: ObjectReference | null;
  images: string[];
  options: ProductOptionRequest[];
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
  option: string;
  value: string;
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

/** What a key says in one language. */
export interface KeyTranslation extends Translated {
  text: string;
  defaultText: string;
  /** Whether an administrator has worded it differently from the default. */
  customized: boolean;
  /** The default it was written against, once there is another; it may have been empty. */
  overriddenDefault: string | null;
}

export interface Translation {
  key: string;
  translations: KeyTranslation[];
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
