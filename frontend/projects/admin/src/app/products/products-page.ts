import { Component, inject } from '@angular/core';
import { AdminProduct } from '@festival/shared/api/product';
import { Formats } from '@festival/shared/i18n/formats';
import { ResourceColumn, ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-products-page',
  imports: [ResourceList],
  template: `<app-resource-list
    kind="products"
    [paged]="true"
    [nameOf]="nameOf"
    [columns]="columns"
    [pictureOf]="pictureOf"
  />`,
})
export class ProductsPage {
  private readonly formats = inject(Formats);

  protected readonly nameOf = ({ name }: AdminProduct) => name;
  protected readonly pictureOf = ({ images }: AdminProduct) => images[0];
  protected readonly columns: readonly ResourceColumn<AdminProduct>[] = [
    { header: 'admin.products.price', number: true, text: ({ price }) => this.formats.price(price) },
    {
      header: 'admin.products.stock',
      number: true,
      text: ({ total_stock }) => this.formats.number(total_stock),
    },
  ];
}
