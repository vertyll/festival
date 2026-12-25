import { ProductDetails } from '@festival/shared/api/types';
import { isSelectable, selectedVariant, toggled } from './variants';

const text = (value: string) => ({ pl: value, en: value });
const option = (code: string, ...values: string[]) => ({
  code,
  name: text(code),
  values: values.map(value => ({ code: value, label: text(value) })),
});

const shirt: Pick<ProductDetails, 'options' | 'variants'> = {
  options: [option('size', 's', 'm'), option('color', 'black', 'yellow')],
  variants: [
    { valueCodes: ['s', 'black'], available: true, stock: null },
    { valueCodes: ['s', 'yellow'], available: false, stock: null },
    { valueCodes: ['m', 'yellow'], available: true, stock: null },
  ],
};

describe('variants of a product', () => {
  it('offers only values that go with what is chosen', () => {
    expect(isSelectable(shirt, {}, 'color', 'yellow')).toBe(true);
    expect(isSelectable(shirt, { size: 's' }, 'color', 'black')).toBe(true);
    expect(isSelectable(shirt, { size: 's' }, 'color', 'yellow')).toBe(false);
  });

  it('knows the variant once every option has a value', () => {
    expect(selectedVariant(shirt, { size: 's' })).toBeUndefined();
    expect(selectedVariant(shirt, { size: 'm', color: 'yellow' })).toBe(shirt.variants[2]);
  });

  it('has one variant when there is nothing to choose', () => {
    const mug = { options: [], variants: [{ valueCodes: [], available: true, stock: 3 }] };

    expect(selectedVariant(mug, {})).toBe(mug.variants[0]);
  });

  it('chooses a value, and gives it up when it is pressed again', () => {
    expect(toggled({ size: 's' }, 'size', 'm')).toEqual({ size: 'm' });
    expect(toggled({ size: 's', color: 'black' }, 'size', 's')).toEqual({ color: 'black' });
  });
});
