import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Artist, Stage } from '@festival/shared/api/types';
import {
  atMost,
  NO_TEXT,
  optionalLocalizedGroup,
  orNone,
  picturesCheck,
  required,
  textControl,
} from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { Formats } from '@festival/shared/i18n/formats';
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
  private readonly formats = inject(Formats);
  private readonly translate = inject(TranslateService);

  /** From the address; `new` for one to be added. */
  readonly id = input.required<string>();

  protected readonly form = new FormGroup({
    name: textControl('', required, atMost(LIMITS.name)),
    stageId: new FormControl('', { nonNullable: true }),
    concertDate: new FormControl<string | null>(null),
    concertTime: new FormControl<string | null>(null),
    images: new FormControl<string[]>([], { nonNullable: true, validators: picturesCheck }),
    description: optionalLocalizedGroup(LIMITS.description),
  });
  protected readonly editor = new ResourceEditor<Artist>({
    kind: 'artists',
    id: this.id,
    form: this.form,
    nameOf: ({ name }) => name,
    fill: ({ name, stage, concertDate, concertTime, images, description }) =>
      this.form.setValue({
        name,
        stageId: stage?.id ?? '',
        concertDate,
        concertTime,
        images,
        description: description ?? NO_TEXT,
      }),
    request: () => {
      const { stageId, description, ...rest } = this.form.getRawValue();
      return { ...rest, stage: stageId ? { id: stageId } : null, description: orNone(description) };
    },
  });

  private readonly stages = httpResource<Stage[]>(() => urlOf('stages'));
  protected readonly stageOptions = computed(() => [
    { value: '', label: this.translate.instant('admin.artists.noStage') as string },
    ...(this.stages.hasValue() ? this.stages.value() : []).map(({ id, name }) => ({
      value: id,
      label: this.formats.localized(name),
    })),
  ]);
}
