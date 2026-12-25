import { Component, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { News } from '@festival/shared/api/types';
import { localizedGroup, picturesCheck } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { Formats } from '@festival/shared/i18n/formats';
import { TranslatePipe } from '@ngx-translate/core';
import { UiFormSection } from '@vertyll/ui/form-layout';
import { LocalizedField } from '../resources/localized-field';
import { PicturesField } from '../resources/pictures-field';
import { ResourceEditor } from '../resources/resource-editor';
import { ResourceForm } from '../resources/resource-form';

@Component({
  selector: 'app-news-item-page',
  imports: [LocalizedField, PicturesField, ReactiveFormsModule, ResourceForm, TranslatePipe, UiFormSection],
  templateUrl: './news-item-page.html',
})
export class NewsItemPage {
  private readonly formats = inject(Formats);

  /** From the address; `new` for one to be added. */
  readonly id = input.required<string>();

  protected readonly form = new FormGroup({
    name: localizedGroup(LIMITS.name),
    images: new FormControl<string[]>([], { nonNullable: true, validators: picturesCheck }),
    description: localizedGroup(LIMITS.description),
  });
  protected readonly editor = new ResourceEditor<News>({
    kind: 'news',
    id: this.id,
    form: this.form,
    nameOf: ({ name }) => this.formats.localized(name),
    fill: ({ name, images, description }) => this.form.setValue({ name, images, description }),
    request: () => this.form.getRawValue(),
  });
}
