import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroChevronUp } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';

/** How far down the page is scrolled, in pixels, before the way back up is offered. */
const FAR_DOWN = 100;

@Component({
  selector: 'app-scroll-to-top',
  imports: [NgIcon, TranslatePipe, UiButton],
  viewProviders: [provideIcons({ heroChevronUp })],
  template: `
    @if (shown()) {
      <button uiButton iconOnly type="button" [attr.aria-label]="'common.scrollToTop' | translate" (click)="scrollUp()">
        <ng-icon name="heroChevronUp" size="24" />
      </button>
    }
  `,
  styleUrl: './scroll-to-top.css',
  host: { '(window:scroll)': 'follow()' },
})
export class ScrollToTop {
  private readonly window = inject(DOCUMENT).defaultView;

  protected readonly shown = signal(false);

  protected follow(): void {
    this.shown.set((this.window?.scrollY ?? 0) > FAR_DOWN);
  }

  protected scrollUp(): void {
    this.window?.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
