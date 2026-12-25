import { signal } from '@angular/core';
import { fieldMessagesOf, Message, messageOf } from '../errors/api-error';

/** Why the back end refused what a form sent: what is wrong with each field, or else one message for the whole form. */
export class Refusal {
  private readonly fields = signal<Record<string, Message>>({});
  private readonly whole = signal<Message | undefined>(undefined);

  /** What is wrong when it is not about the fields. */
  readonly failure = this.whole.asReadonly();

  /** What is wrong with a field, or with something in it, such as `images[2]` in `images`. */
  of(field: string): Message | undefined {
    const fields = this.fields();
    return fields[field] ?? Object.entries(fields).find(([name]) => isWithin(name, field))?.[1];
  }

  take(error: unknown): void {
    const fields = fieldMessagesOf(error);
    this.fields.set(fields);
    this.whole.set(Object.keys(fields).length ? undefined : messageOf(error));
  }

  clear(): void {
    this.fields.set({});
    this.whole.set(undefined);
  }
}

function isWithin(name: string, field: string): boolean {
  return name.startsWith(`${field}.`) || name.startsWith(`${field}[`);
}
