import { HttpClient } from '@angular/common/http';
import { Component, computed, DestroyRef, effect, forwardRef, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Attribute, AttributeForm } from '@festival/shared/api/attribute';
import { ProductOptionForm } from '@festival/shared/api/product';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { LIMITS } from '@festival/shared/forms/limits';
import { Formats } from '@festival/shared/i18n/formats';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroPlus, heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiToggle } from '@vertyll/ui/toggle-group';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiText } from '@vertyll/ui/typography';
import { Observable, tap } from 'rxjs';
import { urlOf } from '../resources/resource';
import { choicesOf, toggled } from './variants';

/** What a buyer chooses of a product, such as its size: attributes, and which of their values the product has. */
@Component({
  selector: 'app-product-options',
  imports: [NgIcon, TranslatePipe, UiButton, UiMenu, UiMenuItem, UiMenuTrigger, UiText, UiToggle, UiTooltip],
  viewProviders: [provideIcons({ heroPlus, heroTrash })],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ProductOptions), multi: true }],
  templateUrl: './product-options.html',
  styleUrl: './product-options.css',
})
export class ProductOptions implements ControlValueAccessor {
  private readonly destroyRef = inject(DestroyRef);
  private readonly errors = inject(ErrorMessages);
  private readonly formats = inject(Formats);
  private readonly http = inject(HttpClient);

  /** Those there are, in the reader's language. */
  readonly attributes = input.required<readonly Attribute[]>();
  /** What is wrong with them; already translated. */
  readonly error = input<string>();

  private readonly options = signal<readonly ProductOptionForm[]>([]);
  /** The attributes of the options in every language, as a product keeps the names of its options in each. */
  private readonly forms = signal<Readonly<Record<string, AttributeForm>>>({});
  private readonly asked = new Set<string>();

  protected readonly shown = computed(() =>
    this.options().map(option => {
      const attribute = this.attributes().find(({ id }) => id === option.code);
      const form = this.forms()[option.code];
      return {
        option,
        name: this.formats.inLanguage(option.translations)?.name ?? '',
        chosen: new Set(option.values.map(({ code }) => code)),
        // Until its texts in every language have come, an attribute shows its values, but none can be chosen.
        ready: !attribute || !!form,
        choices:
          attribute && !form
            ? attribute.values
            : choicesOf(option, form).map(({ code, translations }) => ({
                code,
                label: this.formats.inLanguage(translations)?.label ?? '',
              })),
      };
    }),
  );
  protected readonly unused = computed(() =>
    this.options().length < LIMITS.productOptions
      ? this.attributes().filter(({ id }) => !this.options().some(({ code }) => code === id))
      : [],
  );

  private changed: (options: readonly ProductOptionForm[]) => void = () => undefined;

  constructor() {
    effect(() => this.loadMissing());
  }

  writeValue(options: readonly ProductOptionForm[]): void {
    this.options.set(options);
  }

  registerOnChange(changed: (options: readonly ProductOptionForm[]) => void): void {
    this.changed = changed;
  }

  registerOnTouched(): void {
    // What is wrong is said once the form is sent, not once a field was left.
  }

  protected add({ id }: Attribute): void {
    this.load(id).subscribe({
      next: ({ name, translations }) => {
        if (!this.options().some(({ code }) => code === id)) {
          this.change([...this.options(), { code: id, name, translations, values: [] }]);
        }
      },
      error: (error: unknown) => this.errors.show(error),
    });
  }

  protected remove(option: ProductOptionForm): void {
    this.change(this.options().filter(other => other !== option));
  }

  protected toggle(option: ProductOptionForm, code: string): void {
    const next = toggled(option, code, choicesOf(option, this.forms()[option.code]));
    this.change(this.options().map(other => (other === option ? next : other)));
  }

  private loadMissing(): void {
    const known = new Set(this.attributes().map(({ id }) => id));
    const missing = this.options().filter(({ code }) => known.has(code) && !this.forms()[code]);
    untracked(() => missing.forEach(({ code }) => this.loadOnce(code)));
  }

  private loadOnce(id: string): void {
    if (!this.asked.has(id)) {
      this.asked.add(id);
      this.load(id).subscribe({ error: (error: unknown) => this.errors.show(error) });
    }
  }

  private load(id: string): Observable<AttributeForm> {
    return this.http.get<AttributeForm>(urlOf('attributes', id)).pipe(
      tap(form => this.forms.update(forms => ({ ...forms, [id]: form }))),
      takeUntilDestroyed(this.destroyRef),
    );
  }

  private change(options: readonly ProductOptionForm[]): void {
    this.options.set(options);
    this.changed(options);
  }
}
