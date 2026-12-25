import { ProductOption } from '@festival/shared/api/types';
import { choicesOf, toggled, variantGroup, variantGroupsFor, variantsOf } from './variants';

const label = (text: string) => ({ pl: text, en: text });
const option = (code: string, ...values: string[]): ProductOption => ({
  code,
  name: label(code),
  values: values.map(value => ({ code: value, label: label(value) })),
});

describe('variantGroupsFor', () => {
  it('makes a variant of every combination, and keeps the pieces of those there were', () => {
    const before = [variantGroup(['s', 'red'], '7')];

    expect(variantsOf(variantGroupsFor([option('size', 's', 'm'), option('color', 'red')], before))).toEqual([
      { valueCodes: ['s', 'red'], stock: 7 },
      { valueCodes: ['m', 'red'], stock: 0 },
    ]);
  });

  it('is one variant for a product without options, and none while an option has no value', () => {
    expect(variantsOf(variantGroupsFor([], [variantGroup([], '3')]))).toEqual([{ valueCodes: [], stock: 3 }]);
    expect(variantGroupsFor([option('size')], [])).toEqual([]);
  });
});

describe('the values of an option', () => {
  const attributes = [{ id: 'size', name: label('size'), values: option('size', 's', 'm', 'l').values }];

  it('are those of its attribute, and a retired one the product has', () => {
    expect(choicesOf(option('size', 'xs', 'm'), attributes).map(({ code }) => code)).toEqual(['s', 'm', 'l', 'xs']);
  });

  it('keep the order of the attribute, however they are pressed', () => {
    const choices = choicesOf(option('size', 'l'), attributes);
    const more = toggled(option('size', 'l'), 's', choices);

    expect(more.values.map(({ code }) => code)).toEqual(['s', 'l']);
    expect(toggled(more, 'l', choices).values.map(({ code }) => code)).toEqual(['s']);
  });
});
