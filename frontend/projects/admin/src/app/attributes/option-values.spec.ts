import { FormArray } from '@angular/forms';
import { translationsOf } from '@festival/shared/forms/translations';
import { optionValueGroup, optionValuesCheck, withCodes } from './option-values';

const value = (pl: string, en: string, code = '') => ({ code, label: { pl, en } });

describe('withCodes', () => {
  it('makes a code of the name for a new value, and none twice', () => {
    const values = withCodes([value('Czerwony', 'Red', 'red'), value('Czerwień', 'Red!'), value('Żółty', '')]);

    expect(values.map(({ code }) => code)).toEqual(['red', 'red-2', 'zo-ty']);
    expect(values[0]?.translations).toEqual([
      { language: 'pl', label: 'Czerwony' },
      { language: 'en', label: 'Red' },
    ]);
  });
});

describe('optionValuesCheck', () => {
  const wrong = (...values: ReturnType<typeof value>[]) =>
    (
      optionValuesCheck(
        new FormArray(
          values.map(({ code, label }) => optionValueGroup({ code, translations: translationsOf({ label }) })),
        ),
      )?.['message'] as { code: string } | undefined
    )?.code;

  it('wants a value, and each name once in a language', () => {
    expect(wrong()).toBe('validation.optionValuesRequired');
    expect(wrong(value('Mały', 'S'), value('mały ', 'M'))).toBe('errors.optionValueDuplicated');
    expect(wrong(value('Mały', 'S'), value('Średni', 'M'))).toBeUndefined();
  });
});
