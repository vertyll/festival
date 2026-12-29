import { AttributeForm } from '@festival/shared/api/attribute';
import { ProductOptionForm } from '@festival/shared/api/product';
import { choicesOf, toggled, variantGroup, variantGroupsFor, variantsOf } from './variants';

const option = (code: string, ...values: string[]): ProductOptionForm => ({
  code,
  name: code,
  translations: [{ language: 'pl', name: code }],
  values: values.map(value => ({ code: value, label: value, translations: [{ language: 'pl', label: value }] })),
});

describe('variantGroupsFor', () => {
  it('makes a variant of every combination, and keeps the pieces of those there were', () => {
    const before = [variantGroup(['s', 'red'], '7')];

    expect(variantsOf(variantGroupsFor([option('size', 's', 'm'), option('color', 'red')], before))).toEqual([
      { value_codes: ['s', 'red'], stock: 7 },
      { value_codes: ['m', 'red'], stock: 0 },
    ]);
  });

  it('is one variant for a product without options, and none while an option has no value', () => {
    expect(variantsOf(variantGroupsFor([], [variantGroup([], '3')]))).toEqual([{ value_codes: [], stock: 3 }]);
    expect(variantGroupsFor([option('size')], [])).toEqual([]);
  });
});

describe('the values of an option', () => {
  const attribute: AttributeForm = { id: 'size', language: 'pl', ...option('size', 's', 'm', 'l') };

  it('are those of its attribute, and a retired one the product has', () => {
    expect(choicesOf(option('size', 'xs', 'm'), attribute).map(({ code }) => code)).toEqual(['s', 'm', 'l', 'xs']);
  });

  it('keep the order of the attribute, however they are pressed', () => {
    const choices = choicesOf(option('size', 'l'), attribute);
    const more = toggled(option('size', 'l'), 's', choices);

    expect(more.values.map(({ code }) => code)).toEqual(['s', 'l']);
    expect(toggled(more, 'l', choices).values.map(({ code }) => code)).toEqual(['s']);
  });
});
