import { Message } from '../errors/api-error';
import { Translated } from './language';

/** What a key says in one language. */
export interface KeyTranslation extends Translated {
  text: string;
  default_text: string;
  /** Whether an administrator has worded it differently from the default. */
  customized: boolean;
  /** The default it was written against, once there is another; it may have been empty. */
  overridden_default: string | null;
}

export interface Translation {
  key: string;
  translations: KeyTranslation[];
  /** Nobody may word it differently: it changes only with the code. */
  locked: boolean;
  updated_at: string;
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
