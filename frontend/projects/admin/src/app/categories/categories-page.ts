import { Component, inject } from '@angular/core';
import { Category } from '@festival/shared/api/types';
import { Formats } from '@festival/shared/i18n/formats';
import { ResourceColumn, ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-categories-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="categories" [nameOf]="nameOf" [columns]="columns" />`,
})
export class CategoriesPage {
  private readonly formats = inject(Formats);

  protected readonly nameOf = ({ name }: Category) => this.formats.localized(name);

  protected readonly columns: readonly ResourceColumn<Category>[] = [
    {
      header: 'admin.categories.parent',
      text: ({ parent }) => (parent ? this.formats.localized(parent.name) : ''),
    },
  ];
}
