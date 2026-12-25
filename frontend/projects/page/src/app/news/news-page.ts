import { Component, inject, input } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { News } from '@festival/shared/api/types';
import { Formats } from '@festival/shared/i18n/formats';
import { RichText } from '@festival/shared/i18n/rich-text';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latestOf } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe } from '@ngx-translate/core';
import { Busy } from '../shared/busy';
import { DetailPage } from '../shared/detail-page';

@Component({
  selector: 'app-news-page',
  imports: [Busy, DetailPage, LoadFailure, RichText, TranslatePipe],
  templateUrl: './news-page.html',
})
export class NewsPage {
  protected readonly formats = inject(Formats);

  /** From the address. */
  readonly id = input.required<string>();

  protected readonly news = translatedResource<News>(() => `${API}/news/${encodeURIComponent(this.id())}`);
  protected readonly shown = latestOf(this.news, this.id);
}
