import { Component } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { ProductCard } from '@festival/shared/api/types';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { Grid } from '../shared/grid';
import { ListingPage } from '../shared/listing-page';
import { Reveal } from '../shared/reveal';
import { ProductBox } from './product-box';

@Component({
  selector: 'app-products-page',
  imports: [Grid, ListingPage, ProductBox, Reveal],
  template: `
    <app-listing-page
      heading="page.products.heading"
      emptyText="page.products.empty"
      banner="/images/banermerch.webp"
      [source]="source"
    >
      <ul appGrid>
        @for (product of products(); track product.id) {
          <li [appReveal]="$index"><app-product-box [product]="product" /></li>
        }
      </ul>
    </app-listing-page>
  `,
  styles: `
    ul {
      max-width: 1160px;
      margin-inline: auto;
    }
  `,
})
export class ProductsPage {
  protected readonly source = translatedResource<ProductCard[]>(() => `${API}/products`, { parse: entriesOf });
  protected readonly products = latest(this.source);
}
