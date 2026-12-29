import { API } from '@festival/shared/api/api';
import { Language } from '@festival/shared/api/language';
import { RejectedTranslation, Translation } from '@festival/shared/api/translation';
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
      [translation.key, ...translation.translations.map(each => each.text)].some(value =>
        value.toLowerCase().includes(needle),
      ),
  );
}

/** Whether it is worded differently from the default in a language at least. */
export function isCustomized({ translations }: Translation): boolean {
  return translations.some(({ customized }) => customized);
}

function isIn(show: string, translation: Translation): boolean {
  const { translations } = translation;
  switch (show) {
    case CHANGED:
      return isCustomized(translation);
    case MISSING:
      return translations.some(({ text }) => !text);
    case OUTDATED:
      return translations.some(({ overridden_default }) => overridden_default !== null);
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
