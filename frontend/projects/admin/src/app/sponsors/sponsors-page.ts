import { Component } from '@angular/core';
import { Sponsor } from '@festival/shared/api/types';

import { ResourceColumn, ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-sponsors-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="sponsors" [nameOf]="nameOf" [columns]="columns" [pictureOf]="pictureOf" />`,
})
export class SponsorsPage {
  protected readonly nameOf = ({ name }: Sponsor) => name;
  protected readonly pictureOf = ({ images }: Sponsor) => images[0];
  protected readonly columns: readonly ResourceColumn<Sponsor>[] = [
    { header: 'admin.sponsors.link', text: ({ link }) => link },
  ];
}
