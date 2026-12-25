import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { News } from '@festival/shared/api/types';
import { DateTextPipe, LocalizedPipe } from '@festival/shared/i18n/formats';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { FirstPicturePipe } from '../shared/picture';

@Component({
  selector: 'app-news-box',
  imports: [DateTextPipe, FirstPicturePipe, LocalizedPipe, NgIcon, RouterLink, TranslatePipe],
  viewProviders: [provideIcons({ heroArrowRight })],
  templateUrl: './news-box.html',
  styleUrls: ['../shared/picture-link.css', './news-box.css'],
})
export class NewsBox {
  readonly news = input.required<News>();
}
