import { Language } from './language';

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
