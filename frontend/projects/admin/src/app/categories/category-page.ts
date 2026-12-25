import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Category } from '@festival/shared/api/types';
import { localizedGroup } from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { Formats } from '@festival/shared/i18n/formats';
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
  protected readonly editor = new ResourceEditor<Category>({
    kind: 'categories',
    id: this.id,
    form: this.form,
    fromList: true,
    nameOf: ({ name }) => this.formats.localized(name),
    fill: ({ name, parent }) => this.form.setValue({ name, parentId: parent?.id ?? '' }),
    request: () => {
      const { name, parentId } = this.form.getRawValue();
      return { name, parent: parentId ? { id: parentId } : null };
    },
  });

  private readonly categories = httpResource<Category[]>(() => urlOf('categories'));
  /** A category cannot stand in itself. */
  protected readonly parentOptions = computed(() => [
    { value: '', label: this.translate.instant('admin.categories.noParent') as string },
    ...(this.categories.hasValue() ? this.categories.value() : [])
      .filter(({ id }) => id !== this.id())
      .map(({ id, name }) => ({ value: id, label: this.formats.localized(name) })),
  ]);
}
