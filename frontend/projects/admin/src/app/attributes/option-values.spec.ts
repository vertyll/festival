import { FormArray } from '@angular/forms';
import { OptionValue } from '@festival/shared/api/types';
import { optionValueGroup, optionValuesCheck, withCodes } from './option-values';

const value = (pl: string, en: string, code = ''): OptionValue => ({ code, label: { pl, en } });

describe('withCodes', () => {
  it('makes a code of the name for a new value, and none twice', () => {
    const values = withCodes([value('Czerwony', 'Red', 'red'), value('Czerwień', 'Red!'), value('Żółty', '')]);

    expect(values.map(({ code }) => code)).toEqual(['red', 'red-2', 'zo-ty']);
  });
});

describe('optionValuesCheck', () => {
  const wrong = (...values: OptionValue[]) =>
    (optionValuesCheck(new FormArray(values.map(optionValueGroup)))?.['message'] as { code: string } | undefined)?.code;

  it('wants a value, and each name once in a language', () => {
    expect(wrong()).toBe('validation.optionValuesRequired');
    expect(wrong(value('Mały', 'S'), value('mały ', 'M'))).toBe('errors.optionValueDuplicated');
    expect(wrong(value('Mały', 'S'), value('Średni', 'M'))).toBeUndefined();
  });
});
