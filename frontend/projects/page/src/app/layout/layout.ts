import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CookieBanner } from '@festival/shared/ui/cookie-banner';
import { TranslatePipe } from '@ngx-translate/core';
import { ScrollToTop } from './scroll-to-top';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

/** What stands around every page of the festival. */
@Component({
  selector: 'app-layout',
  imports: [CookieBanner, RouterOutlet, ScrollToTop, SiteFooter, SiteHeader, TranslatePipe],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {}
