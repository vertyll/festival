import { httpResource } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API } from '@festival/shared/api/api';
import { Artist } from '@festival/shared/api/artist';
import { entriesOf } from '@festival/shared/api/entries-of';
import { News } from '@festival/shared/api/news';
import { ProductCard } from '@festival/shared/api/product';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroCreditCard } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiAlert } from '@vertyll/ui/alert';
import { UiButton } from '@vertyll/ui/button';
import { ArtistBox } from '../lineup/artist-box';
import { NewsBox } from '../news/news-box';
import { Busy } from '../shared/busy';
import { Grid } from '../shared/grid';
import { Reveal } from '../shared/reveal';
import { ProductBox } from '../shop/product-box';
import { Newsletter } from './newsletter';

/** The first page: the newest of the artists, the products and the news. */
@Component({
  selector: 'app-home-page',
  imports: [
    ArtistBox,
    Busy,
    Grid,
    LoadFailure,
    NewsBox,
    Newsletter,
    NgIcon,
    ProductBox,
    Reveal,
    RouterLink,
    TranslatePipe,
    UiAlert,
    UiButton,
  ],
  viewProviders: [provideIcons({ heroCreditCard })],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  /** What came of a sign-in, from the address: `failed`, or nothing. */
  readonly login = input<string>();

  protected readonly artists = httpResource<Artist[]>(() => ({ url: `${API}/artists`, params: { limit: 4 } }), {
    parse: entriesOf,
  });
  protected readonly products = translatedResource<ProductCard[]>(
    () => ({
      url: `${API}/products`,
      params: { limit: 8 },
    }),
    { parse: entriesOf },
  );
  protected readonly news = translatedResource<News[]>(() => ({ url: `${API}/news`, params: { limit: 2 } }), {
    parse: entriesOf,
  });

  private readonly newestArtists = latest(this.artists);
  private readonly newestProducts = latest(this.products);
  private readonly newestNews = latest(this.news);

  /** All together, so that no part pushes another down. */
  protected readonly newest = computed(() => {
    const artists = this.newestArtists();
    const products = this.newestProducts();
    const news = this.newestNews();
    return artists && products && news ? { artists, products, news } : undefined;
  });
  protected readonly error = computed(() => this.artists.error() ?? this.products.error() ?? this.news.error());

  protected reload(): void {
    this.artists.reload();
    this.products.reload();
    this.news.reload();
  }
}
