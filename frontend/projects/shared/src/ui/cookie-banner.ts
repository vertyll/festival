import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiLink } from '@vertyll/ui/typography';
import { readCookie, writeCookie } from '../cookies';

const ACCEPTED_COOKIE = 'cookies_accepted';

/** Says that the site keeps cookies, until the person has read it. */
@Component({
  selector: 'app-cookie-banner',
  imports: [RouterLink, TranslatePipe, UiButton, UiLink],
  templateUrl: './cookie-banner.html',
  styleUrl: './cookie-banner.css',
})
export class CookieBanner {
  /** Where the application has its privacy policy and its terms of use. */
  readonly privacyPath = input.required<string>();
  readonly termsPath = input.required<string>();

  protected readonly shown = signal(readCookie(ACCEPTED_COOKIE) === null);

  protected accept(): void {
    writeCookie(ACCEPTED_COOKIE, 'true');
    this.shown.set(false);
  }
}
