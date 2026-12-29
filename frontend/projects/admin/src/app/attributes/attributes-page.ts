import { Component } from '@angular/core';
import { Attribute } from '@festival/shared/api/attribute';
import { ResourceColumn, ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-attributes-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="attributes" [nameOf]="nameOf" [columns]="columns" />`,
})
export class AttributesPage {
  protected readonly nameOf = ({ name }: Attribute) => name;

  protected readonly columns: readonly ResourceColumn<Attribute>[] = [
    {
      header: 'admin.attributes.values',
      long: true,
      text: ({ values }) => values.map(({ label }) => label).join(', '),
    },
  ];
}
