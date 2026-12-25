import { Component, computed, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { entriesOf } from '@festival/shared/api/entries-of';
import { ArtistForm, ArtistRequest, Stage } from '@festival/shared/api/types';
import {
  atMost,
  isBlank,
  optionalLocalizedGroup,
  picturesCheck,
  required,
  textControl,
} from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { textsOf, translationsOf } from '@festival/shared/forms/translations';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiDatePicker } from '@vertyll/ui/date-picker';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormGrid, UiFormSection } from '@vertyll/ui/form-layout';
import { UiSelect } from '@vertyll/ui/select';
import { UiTimePicker } from '@vertyll/ui/time-picker';
import { LocalizedField } from '../resources/localized-field';
import { PicturesField } from '../resources/pictures-field';
import { urlOf } from '../resources/resource';
import { ResourceEditor } from '../resources/resource-editor';
import { ResourceForm } from '../resources/resource-form';

@Component({
  selector: 'app-artist-page',
  imports: [
    LocalizedField,
    PicturesField,
    ReactiveFormsModule,
    ResourceForm,
    TranslatePipe,
    UiDatePicker,
    UiField,
    UiFormGrid,
    UiFormSection,
    UiInput,
    UiSelect,
    UiTimePicker,
  ],
  templateUrl: './artist-page.html',
})
export class ArtistPage {
  private readonly translate = inject(TranslateService);

  /** From the address; `new` for one to be added. */
  readonly id = input.required<string>();

  protected readonly form = new FormGroup({
    name: textControl('', required, atMost(LIMITS.name)),
    concert: new FormGroup({
      stage: new FormControl('', { nonNullable: true }),
      date: new FormControl<string | null>(null),
      time: new FormControl<string | null>(null),
    }),
    images: new FormControl<string[]>([], { nonNullable: true, validators: picturesCheck }),
    description: optionalLocalizedGroup(LIMITS.description),
  });
  protected readonly editor = new ResourceEditor<ArtistForm>({
    kind: 'artists',
    id: this.id,
    form: this.form,
    nameOf: ({ name }) => name,
    fill: ({ name, concert, images, translations }) =>
      this.form.setValue({
        name,
        concert: { ...concert, stage: concert.stage?.id ?? '' },
        images,
        description: textsOf(translations, ({ description }) => description),
      }),
    request: (): ArtistRequest => {
      const { name, images, concert, description } = this.form.getRawValue();
      return {
        name,
        translations: isBlank(description) ? [] : translationsOf({ description }),
        images,
        concert: { ...concert, stage: concert.stage ? { id: concert.stage } : null },
      };
    },
  });

  private readonly stages = translatedResource<Stage[]>(() => urlOf('stages'), { parse: entriesOf });
  protected readonly stageOptions = computed(() => [
    { value: '', label: this.translate.instant('admin.artists.noStage') as string },
    ...(this.stages.hasValue() ? this.stages.value() : []).map(({ id, name }) => ({
      value: id,
      label: name,
    })),
  ]);
}
