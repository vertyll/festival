import { inject, Injectable } from '@angular/core';
import { UiToasts } from '@vertyll/ui/toast';
import { messageOf } from './api-error';
import { Messages } from './messages';

const SHOWN_FOR = 8_000;

/** Says in a corner of the page that something the person did has failed. */
@Injectable({ providedIn: 'root' })
export class ErrorMessages {
  private readonly toasts = inject(UiToasts);
  private readonly messages = inject(Messages);

  show(error: unknown): void {
    const text = this.messages.textOf(messageOf(error));
    if (!this.toasts.shown().some(toast => toast.text === text)) {
      this.toasts.show({ text, tone: 'danger', duration: SHOWN_FOR });
    }
  }
}
