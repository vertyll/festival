import { inject, Injectable, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LocalizedText, SelectedOption } from '../api/types';
import { LanguageChoice } from './language-choice';

/** Where the festival takes place, whose clock every time is told by. */
const TIME_ZONE = 'Europe/Warsaw';

const DATE_STYLES = {
  /** Such as "Friday, 07/04/2027". */
  weekday: { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' },
  long: { dateStyle: 'long' },
  time: { dateStyle: 'medium', timeStyle: 'short' },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateStyle = keyof typeof DATE_STYLES;

/** Names, prices and dates as the reader's language writes them. */
@Injectable({ providedIn: 'root' })
export class Formats {
  private readonly language = inject(LanguageChoice);
  private readonly translate = inject(TranslateService);

  localized(text: LocalizedText): string {
    return text[this.language.current()];
  }

  price(amount: number, currency: string): string {
    return new Intl.NumberFormat(this.language.locale(), { style: 'currency', currency }).format(amount);
  }

  /** An amount alone, where its currency is known. */
  amount(value: number): string {
    return new Intl.NumberFormat(this.language.locale(), { minimumFractionDigits: 2 }).format(value);
  }

  number(value: number): string {
    return new Intl.NumberFormat(this.language.locale()).format(value);
  }

  /** A day, or a moment on the clock of the festival. */
  date(value: string, style: DateStyle): string {
    // A day alone is midnight in UTC, which is the same day in Warsaw.
    return new Intl.DateTimeFormat(this.language.locale(), { ...DATE_STYLES[style], timeZone: TIME_ZONE }).format(
      new Date(value),
    );
  }

  /** What was chosen of a product, such as "Size: M and Color: Black". */
  selection(selection: readonly SelectedOption[]): string {
    const options = selection.map(({ option, value }) =>
      this.translate.instant('common.selectedOption', { option: this.localized(option), value: this.localized(value) }),
    ) as string[];
    return new Intl.ListFormat(this.language.locale(), { type: 'conjunction' }).format(options);
  }
}

@Pipe({ name: 'localized', pure: false })
export class LocalizedPipe implements PipeTransform {
  private readonly formats = inject(Formats);

  transform(text: LocalizedText): string {
    return this.formats.localized(text);
  }
}

@Pipe({ name: 'price', pure: false })
export class PricePipe implements PipeTransform {
  private readonly formats = inject(Formats);

  transform(amount: number, currency: string): string {
    return this.formats.price(amount, currency);
  }
}

@Pipe({ name: 'dateText', pure: false })
export class DateTextPipe implements PipeTransform {
  private readonly formats = inject(Formats);

  transform(value: string, style: DateStyle): string {
    return this.formats.date(value, style);
  }
}

@Pipe({ name: 'selection', pure: false })
export class SelectionPipe implements PipeTransform {
  private readonly formats = inject(Formats);

  transform(selection: readonly SelectedOption[]): string {
    return this.formats.selection(selection);
  }
}
