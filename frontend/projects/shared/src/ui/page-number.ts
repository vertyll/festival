import { computed, effect, Signal } from '@angular/core';
import { querySignal } from '@vertyll/ui/router';

export interface PageNumber {
  /** The page shown, from 1. */
  readonly page: Signal<number>;
  readonly set: (page: number) => void;
}

/** The number of a list's page, kept in the address. */
export function pageNumber(): PageNumber {
  const query = querySignal('page', { isValid: value => /^[1-9]\d{0,6}$/.test(value) });
  return {
    page: computed(() => Number(query() || 1)),
    set: page => query.set(page === 1 ? '' : String(page)),
  };
}

/** Goes back to the last page there is when the one shown is gone, such as after its last entry was deleted. */
export function stayWithinPages({ page, set }: PageNumber, pages: () => number | undefined): void {
  const goBack = (last: number | undefined): void => {
    if (last && page() > last) {
      set(last);
    }
  };
  effect(() => goBack(pages()));
}
