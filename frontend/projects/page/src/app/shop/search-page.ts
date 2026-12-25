import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { ProductCard } from '@festival/shared/api/types';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroMagnifyingGlass } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiAutofocus } from '@vertyll/ui/directives';
import { UiInput, UiInputGroup } from '@vertyll/ui/field';
import { debouncedSignal } from '@vertyll/ui/utilities';
import { Busy } from '../shared/busy';
import { Grid } from '../shared/grid';
import { Reveal } from '../shared/reveal';
import { ProductBox } from './product-box';

/** How long the person rests before what was typed is looked for, in milliseconds. */
const REST = 500;

/** Products by a part of their name. The word is kept in the address, so that the way back shows the same products. */
@Component({
  selector: 'app-search-page',
  imports: [Busy, Grid, LoadFailure, NgIcon, ProductBox, Reveal, TranslatePipe, UiAutofocus, UiInput, UiInputGroup],
  viewProviders: [provideIcons({ heroMagnifyingGlass })],
  templateUrl: './search-page.html',
  styleUrl: './search-page.css',
})
export class SearchPage {
  private readonly router = inject(Router);

  /** What is looked for, from the address. */
  readonly term = input<string>();

  protected readonly typed = linkedSignal(() => this.term() ?? '');
  protected readonly wanted = computed(() => this.typed().trim());
  private readonly rested = debouncedSignal(this.wanted, REST);

  protected readonly source = translatedResource<ProductCard[]>(
    () => {
      const term = this.term()?.trim();
      return term ? { url: `${API}/products`, params: { term } } : undefined;
    },
    { parse: entriesOf },
  );
  protected readonly products = latest(this.source);

  /** Whether what is shown is not yet what was typed. */
  protected readonly searching = computed(() => this.wanted() !== (this.term() ?? '') || this.source.isLoading());

  constructor() {
    effect(() => this.keepInAddress(this.rested()));
  }

  protected type(event: Event): void {
    this.typed.set((event.target as HTMLInputElement).value);
  }

  private keepInAddress(term: string): void {
    void this.router.navigate([], { queryParams: { term: term || null }, replaceUrl: true });
  }
}
