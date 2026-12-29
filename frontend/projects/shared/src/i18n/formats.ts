import { inject, Injectable, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Translated } from '../api/language';
import { Money } from '../api/money';
import { SelectedOption } from '../api/order';
import { COUNTRY_CODES } from './country-codes';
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

  /** Of what a form has in every language, what the reader reads. */
  inLanguage<T extends Translated>(translations: readonly T[]): T | undefined {
    return translations.find(({ language }) => language === this.language.current());
  }

  price({ amount, currency }: Money): string {
    return new Intl.NumberFormat(this.language.locale(), { style: 'currency', currency }).format(amount);
  }

  /** The countries, each with its code, in the order of the reader's alphabet. */
  countries(): { code: string; name: string }[] {
    return COUNTRY_CODES.map(code => ({ code, name: this.country(code) })).sort((a, b) =>
      a.name.localeCompare(b.name, this.language.locale()),
    );
  }

  country(code: string): string {
    return new Intl.DisplayNames(this.language.locale(), { type: 'region' }).of(code) ?? code;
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
      this.translate.instant('common.selectedOption', { option, value }),
    ) as string[];
    return new Intl.ListFormat(this.language.locale(), { type: 'conjunction' }).format(options);
  }
}

@Pipe({ name: 'price', pure: false })
export class PricePipe implements PipeTransform {
  private readonly formats = inject(Formats);

  transform(money: Money): string {
    return this.formats.price(money);
  }
}

/** The name of a country by its code. */
@Pipe({ name: 'country', pure: false })
export class CountryPipe implements PipeTransform {
  private readonly formats = inject(Formats);

  transform(code: string): string {
    return this.formats.country(code);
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
