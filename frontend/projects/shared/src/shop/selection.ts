import { SelectedOption } from '../api/order';
import { ProductOption } from '../api/product';

/** The names of what is chosen of each option, by the codes of its values in the order of the options. */
export function selectionOf(
  options: readonly ProductOption[],
  value_codes: readonly (string | undefined)[],
): SelectedOption[] {
  return options.flatMap(({ name, values }, index) => {
    const value = values.find(({ code }) => code === value_codes[index]);
    return value ? [{ option: name, value: value.label }] : [];
  });
}
