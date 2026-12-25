import { httpResource } from '@angular/common/http';
import { Component, inject, input } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { ArtistDetails } from '@festival/shared/api/types';
import { Formats, LocalizedPipe } from '@festival/shared/i18n/formats';
import { RichText } from '@festival/shared/i18n/rich-text';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe } from '@ngx-translate/core';
import { Busy } from '../shared/busy';
import { DetailPage } from '../shared/detail-page';

@Component({
  selector: 'app-artist-page',
  imports: [Busy, DetailPage, LoadFailure, LocalizedPipe, RichText, TranslatePipe],
  templateUrl: './artist-page.html',
})
export class ArtistPage {
  protected readonly formats = inject(Formats);

  /** From the address. */
  readonly id = input.required<string>();

  protected readonly artist = httpResource<ArtistDetails>(() => `${API}/artists/${encodeURIComponent(this.id())}`);
}
