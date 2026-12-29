import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Artist } from '@festival/shared/api/artist';
import { DateTextPipe } from '@festival/shared/i18n/formats';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { FirstPicturePipe } from '../shared/picture';

@Component({
  selector: 'app-artist-box',
  imports: [DateTextPipe, FirstPicturePipe, NgIcon, RouterLink, TranslatePipe],
  viewProviders: [provideIcons({ heroArrowRight })],
  templateUrl: './artist-box.html',
  styleUrls: ['../shared/picture-link.css', './artist-box.css'],
})
export class ArtistBox {
  readonly artist = input.required<Artist>();
}
