import { AbstractControl, FormArray, FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { OptionValueRequest } from '@festival/shared/api/attribute';
import { Language, LANGUAGES } from '@festival/shared/api/language';
import { LocalizedGroup, localizedGroup } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { LocalizedText, textsOf, translationsOf } from '@festival/shared/forms/translations';

const LONGEST_CODE = 36;

/** One value in the form; its code stays empty until it is saved. */
export type OptionValueGroup = FormGroup<{ code: FormControl<string>; label: LocalizedGroup }>;

export function optionValueGroup(value?: OptionValueRequest): OptionValueGroup {
  return new FormGroup({
    code: new FormControl(value?.code ?? '', { nonNullable: true }),
    label: localizedGroup(
      LIMITS.attributeValue,
      textsOf(value?.translations ?? [], ({ label }) => label),
    ),
  });
}

/** An attribute has a value at least, not too many, and none twice. */
export function optionValuesCheck(values: AbstractControl): ValidationErrors | null {
  const labels = (values as FormArray<OptionValueGroup>).getRawValue().map(({ label }) => label);
  const max = LIMITS.attributeValues;
  if (labels.length === 0) {
    return { message: { code: 'validation.optionValuesRequired' } };
  }
  if (labels.length > max) {
    return { message: { code: 'validation.tooManyAttributeValues', args: { max } } };
  }
  return LANGUAGES.some(language => hasTwice(labels, language))
    ? { message: { code: 'errors.optionValueDuplicated' } }
    : null;
}

function hasTwice(labels: readonly LocalizedText[], language: Language): boolean {
  const names = labels.map(label => label[language].trim().toLowerCase()).filter(Boolean);
  return new Set(names).size < names.length;
}

/** The values for the back end. One without a code gets it from its name; a code once given never changes. */
export function withCodes(values: readonly { code: string; label: LocalizedText }[]): OptionValueRequest[] {
  const taken = new Set(values.map(({ code }) => code).filter(Boolean));
  return values.map(({ code, label }) => {
    const own = code || freeCode(slug(label.en) || slug(label.pl) || 'value', taken);
    taken.add(own);
    return { code: own, translations: translationsOf({ label }) };
  });
}

function freeCode(base: string, taken: ReadonlySet<string>): string {
  let code = base;
  let suffix = 2;
  while (taken.has(code)) {
    code = `${base}-${suffix}`;
    suffix++;
  }
  return code;
}

function slug(text: string): string {
  return text
    .normalize('NFKD')
    .replaceAll(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .slice(0, LONGEST_CODE)
    .replaceAll(/^-|-$/g, '');
}
