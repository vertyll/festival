import { Component, computed, input, linkedSignal, Resource } from '@angular/core';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe } from '@ngx-translate/core';
import { Busy } from './busy';
import { TitleBanner } from './title-banner';

/** What a list is loaded from, and loaded again. */
type ListSource = Resource<readonly unknown[] | undefined> & { reload(): boolean };

/** A page with a list of the festival: its heading, and the boxes once they are loaded. */
@Component({
  selector: 'app-listing-page',
  imports: [Busy, LoadFailure, TitleBanner, TranslatePipe],
  templateUrl: './listing-page.html',
  styleUrl: './listing-page.css',
})
export class ListingPage {
  readonly source = input.required<ListSource>();

  /** The heading, and what stands in place of an empty list, as keys of the catalogue. */
  readonly heading = input.required<string>();
  readonly emptyText = input.required<string>();

  /** The address of the picture over the heading. */
  readonly banner = input<string>();

  /** Once it is, it stays so while the list loads in another language: the page shows the last one until then. */
  protected readonly loaded = linkedSignal<boolean, boolean>({
    source: () => this.source().hasValue(),
    computation: (loaded, previous) => loaded || !!previous?.value,
  });
  protected readonly empty = computed(() => {
    const source = this.source();
    return source.hasValue() && source.value()?.length === 0;
  });
}
