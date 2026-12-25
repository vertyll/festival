import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowUpRight } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';

const LINKS = [
  { path: '/privacypolicy', label: 'page.footer.privacy' },
  { path: '/termsofuse', label: 'page.footer.terms' },
  { path: '/regulations', label: 'page.footer.regulations' },
  { path: '/bagpolicy', label: 'page.footer.bagPolicy' },
] as const;

@Component({
  selector: 'app-site-footer',
  imports: [NgIcon, RouterLink, TranslatePipe],
  viewProviders: [provideIcons({ heroArrowUpRight })],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
})
export class SiteFooter {
  protected readonly links = LINKS;
}
