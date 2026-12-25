import { API } from '@festival/shared/api/api';
import { RejectedTranslation, Translation } from '@festival/shared/api/types';
import { messageOf } from '@festival/shared/errors/api-error';

/** The translations whose key or either text contains what is searched, only the changed ones if asked. */
export function matching(translations: readonly Translation[], text: string, onlyChanged: boolean): Translation[] {
  const needle = text.trim().toLowerCase();
  return translations.filter(
    ({ key, messages, customized }) =>
      (customized || !onlyChanged) &&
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
