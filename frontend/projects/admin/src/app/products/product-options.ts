import { Component, computed, forwardRef, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Attribute, ProductOption } from '@festival/shared/api/types';
import { LIMITS } from '@festival/shared/forms/limits';
import { Formats, LocalizedPipe } from '@festival/shared/i18n/formats';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroPlus, heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiToggle } from '@vertyll/ui/toggle-group';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiText } from '@vertyll/ui/typography';
import { choicesOf, toggled } from './variants';

/** What a buyer chooses of a product, such as its size: attributes, and which of their values the product has. */
@Component({
  selector: 'app-product-options',
  imports: [
    LocalizedPipe,
    NgIcon,
    TranslatePipe,
    UiButton,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiText,
    UiToggle,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroPlus, heroTrash })],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ProductOptions), multi: true }],
  templateUrl: './product-options.html',
  styleUrl: './product-options.css',
})
export class ProductOptions implements ControlValueAccessor {
  private readonly formats = inject(Formats);

  readonly attributes = input.required<readonly Attribute[]>();
  /** What is wrong with them; already translated. */
  readonly error = input<string>();

  private readonly options = signal<readonly ProductOption[]>([]);
  protected readonly shown = computed(() =>
    this.options().map(option => ({
      option,
      name: this.formats.localized(option.name),
      chosen: new Set(option.values.map(({ code }) => code)),
      choices: choicesOf(option, this.attributes()),
    })),
  );
  protected readonly unused = computed(() =>
    this.options().length < LIMITS.productOptions
      ? this.attributes().filter(({ id }) => !this.options().some(({ code }) => code === id))
      : [],
  );

  private changed: (options: readonly ProductOption[]) => void = () => undefined;

  writeValue(options: readonly ProductOption[]): void {
    this.options.set(options);
  }

  registerOnChange(changed: (options: readonly ProductOption[]) => void): void {
    this.changed = changed;
  }

  registerOnTouched(): void {
    // What is wrong is said once the form is sent, not once a field was left.
  }

  protected add({ id, name }: Attribute): void {
    this.change([...this.options(), { code: id, name, values: [] }]);
  }

  protected remove(option: ProductOption): void {
    this.change(this.options().filter(other => other !== option));
  }

  protected toggle(option: ProductOption, code: string): void {
    const next = toggled(option, code, choicesOf(option, this.attributes()));
    this.change(this.options().map(other => (other === option ? next : other)));
  }

  private change(options: readonly ProductOption[]): void {
    this.options.set(options);
    this.changed(options);
  }
}
