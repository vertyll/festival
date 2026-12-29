import { Language, LANGUAGES, Translated } from '../api/language';

/** A text as a form holds it: a field for each language. */
export type LocalizedText = Readonly<Record<Language, string>>;

/** One text of what the back end gives a form, for its fields; empty in a language it is not in. */
export function textsOf<T extends Translated>(translations: readonly T[], text: (translation: T) => string | null) {
  const inLanguage = (language: Language) => {
    const translation = translations.find(other => other.language === language);
    return (translation && text(translation)) ?? '';
  };
  return { pl: inLanguage('pl'), en: inLanguage('en') } satisfies LocalizedText;
}

/** The texts of a form as the back end takes them: `{ name: { pl, en } }` as a name in each language. */
export function translationsOf<Field extends string>(
  texts: Readonly<Record<Field, LocalizedText>>,
): (Translated & Record<Field, string>)[] {
  const fields = Object.entries<LocalizedText>(texts);
  return LANGUAGES.map(language => {
    const inLanguage = Object.fromEntries(fields.map(([field, text]) => [field, text[language]]));
    return { language, ...(inLanguage as Record<Field, string>) };
  });
}

const FIELD_IN_LANGUAGE = new RegExp(String.raw`(\w+)\.(${LANGUAGES.join('|')})$`);

/** Where the back end finds what a form calls `name.en`: `translations.1.name`. */
export function translationPath(path: string): string {
  return path.replace(FIELD_IN_LANGUAGE, (_, field: string, language: Language) =>
    ['translations', LANGUAGES.indexOf(language), field].join('.'),
  );
}
