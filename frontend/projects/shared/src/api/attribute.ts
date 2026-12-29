import { LabelTranslation, Language, NameTranslation } from './language';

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
