import { Component } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { News } from '@festival/shared/api/types';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { Grid } from '../shared/grid';
import { ListingPage } from '../shared/listing-page';
import { Reveal } from '../shared/reveal';
import { NewsBox } from './news-box';

@Component({
  selector: 'app-news-list-page',
  imports: [Grid, ListingPage, NewsBox, Reveal],
  template: `
    <app-listing-page
      heading="page.news.heading"
      emptyText="page.news.empty"
      banner="/images/banernewsy.webp"
      [source]="source"
    >
      <ul appGrid [columns]="news()?.length === 1 ? 'one' : 'two-wide'">
        @for (item of news(); track item.id) {
          <li [appReveal]="$index"><app-news-box [news]="item" /></li>
        }
      </ul>
    </app-listing-page>
  `,
  styles: `
    li {
      width: 100%;
      max-width: 36rem;
    }
  `,
})
export class NewsListPage {
  protected readonly source = translatedResource<News[]>(() => `${API}/news`, { parse: entriesOf });
  protected readonly news = latest(this.source);
}
