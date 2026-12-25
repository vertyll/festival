import { AbstractControl, FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { AttributeForm, OptionValueForm, ProductOptionForm, ProductVariant } from '@festival/shared/api/types';
import { stock, textControl } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';

/** One variant in the form: a value of each option, and how many pieces of it there are. */
export type VariantGroup = FormGroup<{ valueCodes: FormControl<string[]>; stock: FormControl<string> }>;

export function variantGroup(valueCodes: string[], pieces: string): VariantGroup {
  return new FormGroup({
    valueCodes: new FormControl(valueCodes, { nonNullable: true }),
    stock: textControl(pieces, stock),
  });
}

/** A variant for every combination of the values; one that was there before keeps its pieces. */
export function variantGroupsFor(
  options: readonly ProductOptionForm[],
  before: readonly VariantGroup[],
): VariantGroup[] {
  const pieces = new Map(before.map(({ value }) => [keyOf(value.valueCodes ?? []), value.stock]));
  return combinationsOf(options).map(valueCodes => variantGroup(valueCodes, pieces.get(keyOf(valueCodes)) ?? '0'));
}

export function variantsOf(groups: readonly VariantGroup[]): ProductVariant[] {
  return groups
    .map(group => group.getRawValue())
    .map(({ valueCodes, stock: pieces }) => ({ valueCodes, stock: Number(pieces) }));
}

function keyOf(valueCodes: readonly string[]): string {
  return valueCodes.join('\u001f');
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
