import { Component, inject, input } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AttributeForm, AttributeRequest, OptionValueForm } from '@festival/shared/api/attribute';
import { localizedGroup } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { textsOf, translationsOf } from '@festival/shared/forms/translations';
import { Formats } from '@festival/shared/i18n/formats';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroPlus, heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiFormSection } from '@vertyll/ui/form-layout';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiText } from '@vertyll/ui/typography';
import { LocalizedField } from '../resources/localized-field';
import { ResourceEditor } from '../resources/resource-editor';
import { ResourceForm } from '../resources/resource-form';
import { OptionValueGroup, optionValueGroup, optionValuesCheck, withCodes } from './option-values';

@Component({
  selector: 'app-attribute-page',
  imports: [
    LocalizedField,
    NgIcon,
    ReactiveFormsModule,
    ResourceForm,
    TranslatePipe,
    UiButton,
    UiFormSection,
    UiText,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroPlus, heroTrash })],
  templateUrl: './attribute-page.html',
  styleUrl: './attribute-page.css',
})
export class AttributePage {
  private readonly formats = inject(Formats);

  /** From the address; `new` for one to be added. */
  readonly id = input.required<string>();

  protected readonly form = new FormGroup({
    name: localizedGroup(LIMITS.name),
    values: new FormArray<OptionValueGroup>([], optionValuesCheck),
  });
  protected readonly editor = new ResourceEditor<AttributeForm>({
    kind: 'attributes',
    id: this.id,
    form: this.form,
    nameOf: ({ translations }) => this.formats.inLanguage(translations)?.name ?? '',
    fill: ({ translations, values }) => {
      this.form.controls.name.setValue(textsOf(translations, ({ name }) => name));
      this.setValues(values);
    },
    clear: () => this.setValues([]),
    request: (): AttributeRequest => {
      const { name, values } = this.form.getRawValue();
      return { translations: translationsOf({ name }), values: withCodes(values) };
    },
  });

  protected addValue(): void {
    this.form.controls.values.push(optionValueGroup());
  }

  protected removeValue(index: number): void {
    this.form.controls.values.removeAt(index);
  }

  private setValues(values: readonly OptionValueForm[]): void {
    this.form.setControl(
      'values',
      new FormArray(
        values.map(value => optionValueGroup(value)),
        optionValuesCheck,
      ),
    );
  }
}
