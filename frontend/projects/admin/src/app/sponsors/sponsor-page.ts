import { Component, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Sponsor } from '@festival/shared/api/sponsor';
import { atMost, picturesCheck, required, textControl, webAddress } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { TranslatePipe } from '@ngx-translate/core';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormGrid, UiFormSection } from '@vertyll/ui/form-layout';
import { PicturesField } from '../resources/pictures-field';
import { ResourceEditor } from '../resources/resource-editor';
import { ResourceForm } from '../resources/resource-form';

@Component({
  selector: 'app-sponsor-page',
  imports: [
    PicturesField,
    ReactiveFormsModule,
    ResourceForm,
    TranslatePipe,
    UiField,
    UiFormGrid,
    UiFormSection,
    UiInput,
  ],
  templateUrl: './sponsor-page.html',
})
export class SponsorPage {
  /** From the address; `new` for one to be added. */
  readonly id = input.required<string>();

  protected readonly form = new FormGroup({
    name: textControl('', required, atMost(LIMITS.name)),
    link: textControl('', webAddress),
    images: new FormControl<string[]>([], { nonNullable: true, validators: picturesCheck }),
  });
  protected readonly editor = new ResourceEditor<Sponsor>({
    kind: 'sponsors',
    id: this.id,
    form: this.form,
    nameOf: ({ name }) => name,
    fill: ({ name, link, images }) => this.form.setValue({ name, link, images }),
    request: () => this.form.getRawValue(),
  });
}
