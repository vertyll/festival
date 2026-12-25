import { API } from '@festival/shared/api/api';
import { Language, LANGUAGES, RejectedTranslation, Translation } from '@festival/shared/api/types';
import { messageOf } from '@festival/shared/errors/api-error';

export const CHANGED = 'changed';
export const MISSING = 'missing';
export const OUTDATED = 'outdated';
export const SHOWN: readonly string[] = [CHANGED, MISSING, OUTDATED];

export function matching(translations: readonly Translation[], text: string, show?: string): Translation[] {
  const needle = text.trim().toLowerCase();
  return translations.filter(
    translation =>
      (show === undefined || isIn(show, translation)) &&
      [translation.key, ...Object.values(translation.messages)].some(value => value.toLowerCase().includes(needle)),
  );
}

function isIn(show: string, { messages, customized, outdated }: Translation): boolean {
  switch (show) {
    case CHANGED:
      return customized.length > 0;
    case MISSING:
      return LANGUAGES.some(language => !messages[language]);
    case OUTDATED:
      return Object.keys(outdated).length > 0;
    default:
      return true;
  }
}

/** The text of one language, which is worded and given back its default on its own. */
export function urlOfTranslation({ key }: Pick<Translation, 'key'>, language: Language): string {
  return `${API}/admin/translations/${encodeURIComponent(key)}/${language}`;
}

/** What is wrong with each row of a spreadsheet; empty when the back end refused it for another reason. */
export function rejectionsOf(error: unknown): RejectedTranslation[] {
  const rejections: unknown = messageOf(error).args?.['rejections'];
  return Array.isArray(rejections) ? (rejections as RejectedTranslation[]) : [];
}
