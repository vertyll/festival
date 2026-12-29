import { SelectedOptions } from '@festival/shared/api/order';
import { ProductDetails, VariantAvailability } from '@festival/shared/api/product';

type Choosable = Pick<ProductDetails, 'options' | 'variants'>;

/** Whether the variant has everything chosen so far. */
function matches(variant: VariantAvailability, { options }: Choosable, chosen: SelectedOptions): boolean {
  return options.every(({ code }, index) => {
    const value = chosen[code];
    return value === undefined || variant.value_codes[index] === value;
  });
}

/** Whether a value can be bought together with what is chosen of the other options. */
export function isSelectable(product: Choosable, chosen: SelectedOptions, option: string, value: string): boolean {
  const next = { ...chosen, [option]: value };
  return product.variants.some(variant => variant.available && matches(variant, product, next));
}

/** The variant chosen, once every option has a value. */
export function selectedVariant(product: Choosable, chosen: SelectedOptions): VariantAvailability | undefined {
  const complete = product.options.every(({ code }) => chosen[code] !== undefined);
  return complete ? product.variants.find(variant => matches(variant, product, chosen)) : undefined;
}

/** What is chosen after a value was pressed: that value, or none of the option when it was chosen already. */
export function toggled(chosen: SelectedOptions, option: string, value: string): SelectedOptions {
  const others = Object.entries(chosen).filter(([code]) => code !== option);
  return Object.fromEntries(chosen[option] === value ? others : [...others, [option, value]]);
}
