import { Component, computed, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { entriesOf } from '@festival/shared/api/entries-of';
import { Category, CategoryForm, CategoryRequest } from '@festival/shared/api/types';
import { localizedGroup } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { textsOf, translationsOf } from '@festival/shared/forms/translations';
import { Formats } from '@festival/shared/i18n/formats';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiField } from '@vertyll/ui/field';
import { UiFormGrid, UiFormSection } from '@vertyll/ui/form-layout';
import { UiSelect } from '@vertyll/ui/select';
import { LocalizedField } from '../resources/localized-field';
import { urlOf } from '../resources/resource';
import { ResourceEditor } from '../resources/resource-editor';
import { ResourceForm } from '../resources/resource-form';

@Component({
  selector: 'app-category-page',
  imports: [
    LocalizedField,
    ReactiveFormsModule,
    ResourceForm,
    TranslatePipe,
    UiField,
    UiFormGrid,
    UiFormSection,
    UiSelect,
  ],
  templateUrl: './category-page.html',
})
export class CategoryPage {
  private readonly formats = inject(Formats);
  private readonly translate = inject(TranslateService);

  /** From the address; `new` for one to be added. */
  readonly id = input.required<string>();

  protected readonly form = new FormGroup({
    name: localizedGroup(LIMITS.name),
    parentId: new FormControl('', { nonNullable: true }),
  });
  protected readonly editor = new ResourceEditor<CategoryForm>({
    kind: 'categories',
    id: this.id,
    form: this.form,
    nameOf: ({ translations }) => this.formats.inLanguage(translations)?.name ?? '',
    fill: ({ translations, parent }) =>
      this.form.setValue({ name: textsOf(translations, ({ name }) => name), parentId: parent?.id ?? '' }),
    request: (): CategoryRequest => {
      const { name, parentId } = this.form.getRawValue();
      return { translations: translationsOf({ name }), parent: parentId ? { id: parentId } : null };
    },
  });

  private readonly categories = translatedResource<Category[]>(() => urlOf('categories'), { parse: entriesOf });
  /** A category cannot stand in itself. */
  protected readonly parentOptions = computed(() => [
    { value: '', label: this.translate.instant('admin.categories.noParent') as string },
    ...(this.categories.hasValue() ? this.categories.value() : [])
      .filter(({ id }) => id !== this.id())
      .map(({ id, name }) => ({ value: id, label: name })),
  ]);
}
