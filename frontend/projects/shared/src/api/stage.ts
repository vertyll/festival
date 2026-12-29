import { Language, NameTranslation } from './language';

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
