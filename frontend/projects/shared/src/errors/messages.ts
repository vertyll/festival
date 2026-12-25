import { inject, Injectable, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Message } from './api-error';

/** Words a message of the back end, or of a form, in the reader's language. */
@Injectable({ providedIn: 'root' })
export class Messages {
  private readonly translate = inject(TranslateService);

  textOf({ code, args = {} }: Message): string {
    return this.translate.instant(code, args);
  }
}

@Pipe({ name: 'message', pure: false })
export class MessagePipe implements PipeTransform {
  private readonly messages = inject(Messages);

  transform(message: Message): string {
    return this.messages.textOf(message);
  }
}
