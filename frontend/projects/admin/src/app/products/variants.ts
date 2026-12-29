import { AbstractControl, FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { AttributeForm, OptionValueForm } from '@festival/shared/api/attribute';
import { ProductOptionForm, ProductVariant } from '@festival/shared/api/product';
import { stock, textControl } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';

/** One variant in the form: a value of each option, and how many pieces of it there are. */
export type VariantGroup = FormGroup<{ value_codes: FormControl<string[]>; stock: FormControl<string> }>;

export function variantGroup(value_codes: string[], pieces: string): VariantGroup {
  return new FormGroup({
    value_codes: new FormControl(value_codes, { nonNullable: true }),
    stock: textControl(pieces, stock),
  });
}

/** A variant for every combination of the values; one that was there before keeps its pieces. */
export function variantGroupsFor(
  options: readonly ProductOptionForm[],
  before: readonly VariantGroup[],
): VariantGroup[] {
  const pieces = new Map(before.map(({ value }) => [keyOf(value.value_codes ?? []), value.stock]));
  return combinationsOf(options).map(value_codes => variantGroup(value_codes, pieces.get(keyOf(value_codes)) ?? '0'));
}

export function variantsOf(groups: readonly VariantGroup[]): ProductVariant[] {
  return groups
    .map(group => group.getRawValue())
    .map(({ value_codes, stock: pieces }) => ({ value_codes, stock: Number(pieces) }));
}

function keyOf(value_codes: readonly string[]): string {
  return value_codes.join('\u001f');
}

function combinationsOf(options: readonly ProductOptionForm[]): string[][] {
  return options.reduce<string[][]>(
    (begun, { values }) => begun.flatMap(codes => values.map(({ code }) => [...codes, code])),
    [[]],
  );
}

/** Each option of a product has a value at least, and not too many. */
export function optionsCheck({ value }: AbstractControl<readonly ProductOptionForm[]>): ValidationErrors | null {
  const max = LIMITS.optionValues;
  if (value.some(({ values }) => values.length === 0)) {
    return { message: { code: 'validation.optionValuesRequired' } };
  }
  return value.some(({ values }) => values.length > max)
    ? { message: { code: 'validation.tooManyOptionValues', args: { max } } }
    : null;
}

/** What may be chosen of an option: the values of its attribute, and those the product has though they were retired. */
export function choicesOf(option: ProductOptionForm, attribute?: AttributeForm): OptionValueForm[] {
  const values = attribute?.values ?? [];
  return [...values, ...option.values.filter(({ code }) => !values.some(value => value.code === code))];
}

/** The option with a value put in or taken out, its values in the order of the choices. */
export function toggled(
  option: ProductOptionForm,
  code: string,
  choices: readonly OptionValueForm[],
): ProductOptionForm {
  const chosen = new Set(option.values.map(value => value.code));
  if (!chosen.delete(code)) {
    chosen.add(code);
  }
  return { ...option, values: choices.filter(value => chosen.has(value.code)) };
}
