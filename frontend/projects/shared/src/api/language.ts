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

export interface DescriptionTranslation extends Translated {
  description: string;
}
