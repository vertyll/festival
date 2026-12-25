import { inject, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { Message } from '../errors/api-error';
import { Messages } from '../errors/messages';
import { Refusal } from './refusal';
import { translationPath } from './translations';

/**
 * What is wrong with a form, once the person has tried to send it: here at once, or as the back end says.
 *
 * Made where a component is, as it takes the language from there.
 */
export class FormErrors {
  private readonly messages = inject(Messages);
  private readonly refusal = new Refusal();
  private readonly tried = signal(false);

  /** What is wrong when it is not about a field. */
  readonly failure = this.refusal.failure;

  /** @param prefix - what the back end puts before the names of the fields, such as `shipping.` */
  constructor(
    private readonly form: AbstractControl,
    private readonly prefix = '',
  ) {}

  /** What to say of a field, by its path in the form, such as `name.pl`. */
  of(path: string): string | undefined {
    const message = this.tried()
      ? (this.wrongIn(path) ?? this.refusal.of(this.prefix + indexed(translationPath(path))))
      : undefined;
    return message && this.messages.textOf(message);
  }

  /** The person sends the form: from now on it says what is wrong. Answers whether it may go. */
  begin(): boolean {
    this.tried.set(true);
    this.refusal.clear();
    return this.form.valid;
  }

  take(error: unknown): void {
    this.refusal.take(error);
  }

  /** Forgets everything, for a form that begins anew. */
  clear(): void {
    this.tried.set(false);
    this.refusal.clear();
  }

  private wrongIn(path: string): Message | undefined {
    const control = this.form.get(path);
    const own = control?.errors?.['message'] as Message | undefined;
    // A text in both languages is checked whole, and says what is wrong in each.
    return own ?? (control?.parent?.errors?.[path.split('.').at(-1) ?? ''] as Message | undefined);
  }
}

/** The path as the back end writes it: `values.0.label` as `values[0].label`. */
function indexed(path: string): string {
  return path.replaceAll(/\.(\d+)/g, '[$1]');
}
