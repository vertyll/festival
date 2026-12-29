import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { Sponsor } from '@festival/shared/api/sponsor';
import { latest } from '@festival/shared/ui/latest';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { Grid } from '../shared/grid';
import { ListingPage } from '../shared/listing-page';
import { FirstPicturePipe } from '../shared/picture';
import { Reveal } from '../shared/reveal';

@Component({
  selector: 'app-sponsors-page',
  imports: [FirstPicturePipe, Grid, ListingPage, NgIcon, Reveal, TranslatePipe],
  viewProviders: [provideIcons({ heroArrowRight })],
  templateUrl: './sponsors-page.html',
  styleUrls: ['../shared/picture-link.css', './sponsors-page.css'],
})
export class SponsorsPage {
  protected readonly source = httpResource<Sponsor[]>(() => `${API}/sponsors`, { parse: entriesOf });
  protected readonly sponsors = latest(this.source);
}
