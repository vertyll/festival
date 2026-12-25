import { Component, computed, effect, linkedSignal, untracked } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { PageOf } from '@festival/shared/api/page-of';
import { ProductCard } from '@festival/shared/api/types';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { pageNumber, stayWithinPages } from '@festival/shared/ui/page-number';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroMagnifyingGlass } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiAutofocus } from '@vertyll/ui/directives';
import { UiInput, UiInputGroup } from '@vertyll/ui/field';
import { querySignal } from '@vertyll/ui/router';
import { debouncedSignal } from '@vertyll/ui/utilities';
import { Busy } from '../shared/busy';
import { Grid } from '../shared/grid';
import { Pages } from '../shared/pages';
import { Reveal } from '../shared/reveal';
import { ProductBox } from './product-box';

/** How long the person rests before what was typed is looked for, in milliseconds. */
const REST = 500;

const PAGE_SIZE = 24;

/** Products by a part of their name. The word is kept in the address, so that the way back shows the same products. */
@Component({
  selector: 'app-search-page',
  imports: [
    Busy,
    Grid,
    LoadFailure,
    NgIcon,
    Pages,
    ProductBox,
    Reveal,
    TranslatePipe,
    UiAutofocus,
    UiInput,
    UiInputGroup,
  ],
  viewProviders: [provideIcons({ heroMagnifyingGlass })],
  templateUrl: './search-page.html',
  styleUrl: './search-page.css',
})
export class SearchPage {
  /** What is looked for, from the address. */
  private readonly term = querySignal('term', { replaceUrl: true });
  protected readonly paging = pageNumber();

  protected readonly typed = linkedSignal(() => this.term());
  protected readonly wanted = computed(() => this.typed().trim());
  private readonly rested = debouncedSignal(this.wanted, REST);

  protected readonly source = translatedResource<PageOf<ProductCard>>(() => {
    const term = this.term().trim();
    return term
      ? { url: `${API}/products`, params: { term, page: this.paging.page() - 1, size: PAGE_SIZE } }
      : undefined;
  });
  protected readonly page = latest(this.source);

  /** Whether what is shown is not yet what was typed. */
  protected readonly searching = computed(() => this.wanted() !== this.term().trim() || this.source.isLoading());

  constructor() {
    effect(() => this.search(this.rested()));
    stayWithinPages(this.paging, () => this.page()?.pagination.totalPages);
  }

  protected type(event: Event): void {
    this.typed.set((event.target as HTMLInputElement).value);
  }

  /** What has rested is older than what the address says when the way back changed it, so it is left alone then. */
  private search(term: string): void {
    if (term === untracked(this.wanted) && term !== untracked(this.term)) {
      this.term.set(term);
      this.paging.set(1);
    }
  }
}
