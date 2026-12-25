import { Component, inject } from '@angular/core';
import { AdminProduct } from '@festival/shared/api/types';
import { Formats } from '@festival/shared/i18n/formats';
import { ResourceColumn, ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-products-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="products" [nameOf]="nameOf" [columns]="columns" [pictureOf]="pictureOf" />`,
})
export class ProductsPage {
  private readonly formats = inject(Formats);

  protected readonly nameOf = ({ name }: AdminProduct) => this.formats.localized(name);
  protected readonly pictureOf = ({ images }: AdminProduct) => images[0];
  protected readonly columns: readonly ResourceColumn<AdminProduct>[] = [
    { header: 'admin.products.price', number: true, text: ({ price }) => this.formats.amount(price) },
    {
      header: 'admin.products.stock',
      number: true,
      text: ({ variants }) => this.formats.number(variants.reduce((sum, { stock }) => sum + stock, 0)),
    },
  ];
}
