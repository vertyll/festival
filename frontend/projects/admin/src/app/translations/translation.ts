import { API } from '@festival/shared/api/api';
import { RejectedTranslation, Translation } from '@festival/shared/api/types';
import { messageOf } from '@festival/shared/errors/api-error';

export const CHANGED = 'changed';
export const MISSING = 'missing';

export function matching(translations: readonly Translation[], text: string, show?: string): Translation[] {
  const needle = text.trim().toLowerCase();
  return translations.filter(
    ({ key, messages, customized }) =>
      (customized || show !== CHANGED) &&
      (!messages.pl || !messages.en || show !== MISSING) &&
      [key, messages.pl, messages.en].some(value => value.toLowerCase().includes(needle)),
  );
}

export function urlOfTranslation({ key }: Pick<Translation, 'key'>): string {
  return `${API}/admin/translations/${encodeURIComponent(key)}`;
}

/** What is wrong with each row of a spreadsheet; empty when the back end refused it for another reason. */
export function rejectionsOf(error: unknown): RejectedTranslation[] {
  const rejections: unknown = messageOf(error).args?.['rejections'];
  return Array.isArray(rejections) ? (rejections as RejectedTranslation[]) : [];
}
