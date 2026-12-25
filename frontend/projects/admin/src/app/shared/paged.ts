import { computed, Signal } from '@angular/core';
import { PageQuery } from './page-query';

/** The rows of the page shown, of a list that is all here; past its end, those of the last page. */
export function pageOf<T>(all: Signal<readonly T[] | undefined>, paging: PageQuery): Signal<readonly T[]> {
  return computed(() => {
    const [rows, size] = [all() ?? [], paging.size()];
    const page = Math.min(paging.page(), Math.max(1, Math.ceil(rows.length / size)));
    return rows.slice((page - 1) * size, page * size);
  });
}

export function contains(text: string, searched: string): boolean {
  return text.toLowerCase().includes(searched.trim().toLowerCase());
}
