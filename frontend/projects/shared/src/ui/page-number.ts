import { computed, effect, Signal } from '@angular/core';
import { querySignal } from '@vertyll/ui/router';
import { pagesOf, Pagination } from '../api/page-of';

export interface PageNumber {
  /** The page shown, from 1. */
  readonly page: Signal<number>;
  readonly set: (page: number) => void;
}

/** The page as the back end takes it. */
export function pageParams({ page }: PageNumber, limit: number): { offset: number; limit: number } {
  return { offset: (page() - 1) * limit, limit };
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
export function stayWithinPages({ page, set }: PageNumber, shown: () => Pagination | undefined): void {
  const goBack = (pagination: Pagination | undefined): void => {
    const last = pagination && pagesOf(pagination);
    if (last && page() > last) {
      set(last);
    }
  };
  effect(() => goBack(shown()));
}
