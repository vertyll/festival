import { Component, inject } from '@angular/core';
import { Attribute } from '@festival/shared/api/types';
import { Formats } from '@festival/shared/i18n/formats';
import { ResourceColumn, ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-attributes-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="attributes" [nameOf]="nameOf" [columns]="columns" />`,
})
export class AttributesPage {
  private readonly formats = inject(Formats);

  protected readonly nameOf = ({ name }: Attribute) => this.formats.localized(name);

  protected readonly columns: readonly ResourceColumn<Attribute>[] = [
    {
      header: 'admin.attributes.values',
      text: ({ values }) => values.map(({ label }) => this.formats.localized(label)).join(', '),
    },
  ];
}
