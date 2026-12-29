import { Language, Translated } from './language';

export interface News {
  id: string;
  name: string;
  description: string;
  language: Language;
  images: string[];
  created_at: string;
  updated_at: string;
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
