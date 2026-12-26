import { Component } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { PageOf } from '@festival/shared/api/page-of';
import { ProductCard } from '@festival/shared/api/types';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { pageNumber, pageParams, stayWithinPages } from '@festival/shared/ui/page-number';
import { Grid } from '../shared/grid';
import { ListingPage } from '../shared/listing-page';
import { Pages } from '../shared/pages';
import { Reveal } from '../shared/reveal';
import { ProductBox } from './product-box';

/** As many as fill whole rows of the grid. */
const PAGE_SIZE = 24;

@Component({
  selector: 'app-products-page',
  imports: [Grid, ListingPage, Pages, ProductBox, Reveal],
  template: `
    <app-listing-page
      heading="page.products.heading"
      emptyText="page.products.empty"
      banner="/images/banermerch.webp"
      [source]="source"
    >
      <ul appGrid>
        @for (product of page()?.items; track product.id) {
          <li [appReveal]="$index"><app-product-box [product]="product" /></li>
        }
      </ul>
      <app-pages [paging]="paging" [pagination]="page()?.pagination" />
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
  protected readonly paging = pageNumber();
  protected readonly source = translatedResource<PageOf<ProductCard>>(() => ({
    url: `${API}/products`,
    params: pageParams(this.paging, PAGE_SIZE),
  }));
  protected readonly page = latest(this.source);

  constructor() {
    stayWithinPages(this.paging, () => this.page()?.pagination);
  }
}
