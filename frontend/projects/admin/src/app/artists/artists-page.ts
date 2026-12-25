import { Component, inject } from '@angular/core';
import { Artist } from '@festival/shared/api/types';
import { Formats } from '@festival/shared/i18n/formats';
import { ResourceColumn, ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-artists-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="artists" [nameOf]="nameOf" [columns]="columns" [pictureOf]="pictureOf" />`,
})
export class ArtistsPage {
  private readonly formats = inject(Formats);

  protected readonly nameOf = ({ name }: Artist) => name;
  protected readonly pictureOf = ({ images }: Artist) => images[0];
  protected readonly columns: readonly ResourceColumn<Artist>[] = [
    {
      header: 'admin.artists.concertDate',
      text: ({ concertDate }) => (concertDate ? this.formats.date(concertDate, 'long') : ''),
    },
    { header: 'admin.artists.concertTime', text: ({ concertTime }) => concertTime ?? '' },
  ];
}
