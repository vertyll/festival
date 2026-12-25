import { textsOf, translationPath, translationsOf } from './translations';

const NAMES = [
  { language: 'pl' as const, name: 'Scena' },
  { language: 'en' as const, name: 'Stage' },
];

describe('the texts of a form', () => {
  it('go to the back end as a translation for each language, and come back', () => {
    const name = textsOf(NAMES, translation => translation.name);

    expect(name).toEqual({ pl: 'Scena', en: 'Stage' });
    expect(translationsOf({ name })).toEqual(NAMES);
  });

  it('are empty where there is no text', () => {
    expect(textsOf([{ language: 'pl', text: null }], ({ text }) => text)).toEqual({ pl: '', en: '' });
  });

  it('are found where the back end says something is wrong with them', () => {
    expect(translationPath('name.en')).toBe('translations.1.name');
    expect(translationPath('values.0.label.pl')).toBe('values.0.translations.0.label');
    expect(translationPath('shipping.name')).toBe('shipping.name');
  });
});
