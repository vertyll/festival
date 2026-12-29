import { Language, NameTranslation } from './language';
import { ObjectReference, Reference } from './reference';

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
