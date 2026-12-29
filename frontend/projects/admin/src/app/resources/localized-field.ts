import { booleanAttribute, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { LANGUAGES } from '@festival/shared/api/language';
import { LocalizedGroup } from '@festival/shared/forms/checks';
import { FormErrors } from '@festival/shared/forms/form-errors';
import { TranslatePipe } from '@ngx-translate/core';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormGrid } from '@vertyll/ui/form-layout';

/** A text in both languages, side by side: a line each, or an area where it has `rows`. */
@Component({
  selector: 'app-localized-field',
  imports: [ReactiveFormsModule, TranslatePipe, UiField, UiFormGrid, UiInput],
  template: `
    <ui-form-grid [formGroup]="group()">
      @for (language of languages; track language) {
        <ui-field
          [required]="required()"
          [label]="label() + ' (' + ('common.language.short.' + language | translate) + ')'"
          [error]="errors().of(path() + '.' + language)"
        >
          @if (rows(); as rows) {
            <textarea uiInput [rows]="rows" [lang]="language" [formControlName]="language"></textarea>
          } @else {
            <input uiInput type="text" autocomplete="off" [lang]="language" [formControlName]="language" />
          }
        </ui-field>
      }
    </ui-form-grid>
  `,
})
export class LocalizedField {
  readonly group = input.required<LocalizedGroup>();
  /** Where the group is in the form, for what is wrong with it. */
  readonly path = input.required<string>();
  readonly errors = input.required<FormErrors>();
  /** Already translated. */
  readonly label = input.required<string>();
  readonly required = input(false, { transform: booleanAttribute });
  readonly rows = input<number>();

  protected readonly languages = LANGUAGES;
}
