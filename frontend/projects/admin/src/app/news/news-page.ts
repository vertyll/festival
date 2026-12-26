import { Component, inject } from '@angular/core';
import { News } from '@festival/shared/api/types';
import { Formats } from '@festival/shared/i18n/formats';
import { ResourceColumn, ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-news-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="news" [nameOf]="nameOf" [columns]="columns" [pictureOf]="pictureOf" />`,
})
export class NewsPage {
  private readonly formats = inject(Formats);

  protected readonly nameOf = ({ name }: News) => name;
  protected readonly pictureOf = ({ images }: News) => images[0];
  protected readonly columns: readonly ResourceColumn<News>[] = [
    { header: 'admin.news.createdAt', text: ({ created_at }) => this.formats.date(created_at, 'time') },
  ];
}
