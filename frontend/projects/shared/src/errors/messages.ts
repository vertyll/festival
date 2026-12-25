import { inject, Injectable, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LanguageChoice } from '../i18n/language-choice';
import { Message } from './api-error';

/** Words a message of the back end, or of a form, in the reader's language. */
@Injectable({ providedIn: 'root' })
export class Messages {
  private readonly translate = inject(TranslateService);
  private readonly language = inject(LanguageChoice);

  textOf({ code, args = {} }: Message): string {
    const language = this.language.current();
    const inLanguage = Object.entries(args).map(([name, value]) => [
      name,
      typeof value === 'object' ? value[language] : value,
    ]);
    return this.translate.instant(code, Object.fromEntries(inLanguage));
  }
}

@Pipe({ name: 'message', pure: false })
export class MessagePipe implements PipeTransform {
  private readonly messages = inject(Messages);

  transform(message: Message): string {
    return this.messages.textOf(message);
  }
}
