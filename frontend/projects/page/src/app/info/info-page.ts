import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TitleBanner } from '../shared/title-banner';

const PARAGRAPHS = ['page.info.openingHours', 'page.info.identityDocument', 'page.info.minors'] as const;

/** What a visitor should know, and the map of the place. */
@Component({
  selector: 'app-info-page',
  imports: [TitleBanner, TranslatePipe],
  templateUrl: './info-page.html',
  styleUrl: './info-page.css',
})
export class InfoPage {
  protected readonly paragraphs = PARAGRAPHS;
}
