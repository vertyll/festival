import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Language, LANGUAGES, LocalizedText } from '../api/types';
import { Message } from '../errors/api-error';
import { LIMITS } from './limits';

// The rules the back end keeps too, so that a person learns at once what it would refuse. Each says what is wrong as
// a message of the catalogue, under `message`; that of a text in both languages, under the language it is wrong in.

/** Why a value will not do, or nothing. */
type Check = (text: string) => Message | undefined;

export function required(text: string): Message | undefined {
  return text.trim() ? undefined : { code: 'validation.required' };
}

export function atMost(max: number): Check {
  return text => (text.trim().length > max ? { code: 'validation.tooLong', args: { max } } : undefined);
}

const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

export function email(text: string): Message | undefined {
  const typed = text.trim();
  return EMAIL.test(typed) && typed.length <= LIMITS.email ? undefined : { code: 'validation.email' };
}

export function webAddress(text: string): Message | undefined {
  const typed = text.trim();
  const url = URL.canParse(typed) ? new URL(typed) : undefined;
  return typed.length <= LIMITS.url && url && ['http:', 'https:'].includes(url.protocol)
    ? undefined
    : { code: 'validation.url' };
}

export function price(text: string): Message | undefined {
  const value = decimalOf(text);
  return isAmount(value) && value > 0 ? largest(value, LIMITS.price) : { code: 'validation.price' };
}

export function shippingPrice(text: string): Message | undefined {
  const value = decimalOf(text);
  return isAmount(value) && value >= 0 ? largest(value, LIMITS.shippingPrice) : { code: 'validation.shippingPrice' };
}

export function stock(text: string): Message | undefined {
  const value = decimalOf(text);
  return Number.isInteger(value) && value >= 0 ? largest(value, LIMITS.stock) : { code: 'validation.stock' };
}

/** The number typed, with a comma or a point; `NaN` for none. */
export function decimalOf(text: string): number {
  return text.trim() ? Number(text.trim().replace(',', '.')) : Number.NaN;
}

function isAmount(value: number): boolean {
  return Number.isFinite(value) && Math.abs(Math.round(value * 100) - value * 100) < 1e-6;
}

function largest(value: number, max: number): Message | undefined {
  return value > max ? { code: 'validation.tooLarge', args: { value: max } } : undefined;
}

/** A text that passes each check; the first that it does not says why. */
export function textControl(text: string, ...checks: Check[]): FormControl<string> {
  const validators: ValidatorFn = ({ value }: AbstractControl<string>) => {
    const message = firstOf(checks, value);
    return message ? { message } : null;
  };
  return new FormControl(text, { nonNullable: true, validators });
}

/** As many pictures as one thing may have. */
export function picturesCheck({ value }: AbstractControl<readonly string[]>): ValidationErrors | null {
  const max = LIMITS.images;
  return value.length > max ? { message: { code: 'validation.tooManyImages', args: { max } } } : null;
}

export const NO_TEXT: LocalizedText = { pl: '', en: '' };

export type LocalizedGroup = FormGroup<Record<Language, FormControl<string>>>;

/** A text needed in both languages. */
export function localizedGroup(max: number, text?: LocalizedText): LocalizedGroup {
  return inBothLanguages(text, value => inEach(value, max));
}

/** A text there may be none of; begun in one language, it is needed in the other. */
export function optionalLocalizedGroup(max: number, text?: LocalizedText): LocalizedGroup {
  return inBothLanguages(text, value => (isBlank(value) ? null : inEach(value, max)));
}

/** The text as the back end takes one there may be none of. */
export function orNone(text: LocalizedText): LocalizedText | null {
  return isBlank(text) ? null : text;
}

function isBlank(text: LocalizedText): boolean {
  return LANGUAGES.every(language => !text[language].trim());
}

function inBothLanguages(
  text: LocalizedText | undefined,
  check: (value: LocalizedText) => ValidationErrors | null,
): LocalizedGroup {
  const control = (language: Language) => new FormControl(text?.[language] ?? '', { nonNullable: true });
  return new FormGroup(
    { pl: control('pl'), en: control('en') },
    { validators: ({ value }: AbstractControl<LocalizedText>) => check(value) },
  );
}

function inEach(text: LocalizedText, max: number): ValidationErrors | null {
  const wrong = LANGUAGES.map(language => [language, firstOf([required, atMost(max)], text[language])]).filter(
    ([, message]) => message,
  );
  return wrong.length ? Object.fromEntries(wrong) : null;
}

function firstOf(checks: readonly Check[], text: string): Message | undefined {
  for (const check of checks) {
    const message = check(text);
    if (message) {
      return message;
    }
  }
  return undefined;
}
