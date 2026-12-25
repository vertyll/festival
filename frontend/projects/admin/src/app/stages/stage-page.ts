import { Component, inject, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { StageForm, StageRequest } from '@festival/shared/api/types';
import { localizedGroup } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { textsOf, translationsOf } from '@festival/shared/forms/translations';
import { Formats } from '@festival/shared/i18n/formats';
import { TranslatePipe } from '@ngx-translate/core';
import { UiFormSection } from '@vertyll/ui/form-layout';
import { LocalizedField } from '../resources/localized-field';
import { ResourceEditor } from '../resources/resource-editor';
import { ResourceForm } from '../resources/resource-form';

@Component({
  selector: 'app-stage-page',
  imports: [LocalizedField, ReactiveFormsModule, ResourceForm, TranslatePipe, UiFormSection],
  templateUrl: './stage-page.html',
})
export class StagePage {
  private readonly formats = inject(Formats);

  /** From the address; `new` for one to be added. */
  readonly id = input.required<string>();

  protected readonly form = new FormGroup({
    name: localizedGroup(LIMITS.name),
  });
  protected readonly editor = new ResourceEditor<StageForm>({
    kind: 'stages',
    id: this.id,
    form: this.form,
    nameOf: ({ translations }) => this.formats.inLanguage(translations)?.name ?? '',
    fill: ({ translations }) => this.form.setValue({ name: textsOf(translations, ({ name }) => name) }),
    request: (): StageRequest => ({ translations: translationsOf(this.form.getRawValue()) }),
  });
}
