import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { Artist } from '@festival/shared/api/artist';
import { entriesOf } from '@festival/shared/api/entries-of';
import { latest } from '@festival/shared/ui/latest';
import { Grid } from '../shared/grid';
import { ListingPage } from '../shared/listing-page';
import { Reveal } from '../shared/reveal';
import { ArtistBox } from './artist-box';

@Component({
  selector: 'app-lineup-page',
  imports: [ArtistBox, Grid, ListingPage, Reveal],
  template: `
    <app-listing-page
      heading="page.lineup.heading"
      emptyText="page.lineup.empty"
      banner="/images/banerlineup.webp"
      [source]="source"
    >
      <ul appGrid>
        @for (artist of artists(); track artist.id) {
          <li [appReveal]="$index"><app-artist-box [artist]="artist" /></li>
        }
      </ul>
    </app-listing-page>
  `,
})
export class LineupPage {
  protected readonly source = httpResource<Artist[]>(() => `${API}/artists`, { parse: entriesOf });
  protected readonly artists = latest(this.source);
}
