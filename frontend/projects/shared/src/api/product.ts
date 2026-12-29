import { OptionValue, OptionValueForm, OptionValueRequest } from './attribute';
import { Language, NameTranslation, Translated } from './language';
import { Money } from './money';
import { ObjectReference, Reference } from './reference';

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
  value_codes: string[];
  stock: number;
}

export interface ProductCard {
  id: string;
  name: string;
  language: Language;
  price: Money;
  images: string[];
  options: ProductOption[];
}

export interface VariantAvailability {
  value_codes: string[];
  available: boolean;
  stock: number | null;
}

export interface ProductDetails {
  id: string;
  name: string;
  description: string | null;
  language: Language;
  price: Money;
  images: string[];
  options: ProductOption[];
  variants: VariantAvailability[];
  total_stock: number | null;
  category_path: Reference[];
}

export interface AdminProduct {
  id: string;
  name: string;
  language: Language;
  price: Money;
  images: string[];
  total_stock: number;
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
  price: Money;
  category: ObjectReference | null;
  images: string[];
  options: ProductOptionForm[];
  variants: ProductVariant[];
  created_at: string;
  updated_at: string;
}

export interface ProductRequest {
  translations: ProductTranslation[];
  price: Money;
  category: ObjectReference | null;
  images: string[];
  options: ProductOptionRequest[];
  variants: ProductVariant[];
}
