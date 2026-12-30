import { Component } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { CountedPageOf, WITH_TOTAL } from '@festival/shared/api/page-of';
import { ProductCard } from '@festival/shared/api/product';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { cursorPages } from '@festival/shared/ui/page-number';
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
      <app-pages [paging]="paging" />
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
  protected readonly paging = cursorPages(
    () => this.page(),
    () => PAGE_SIZE,
  );
  protected readonly source = translatedResource<CountedPageOf<ProductCard>>(() => ({
    url: `${API}/products`,
    headers: WITH_TOTAL,
    params: this.paging.params(),
  }));
  protected readonly page = latest(this.source);
}
