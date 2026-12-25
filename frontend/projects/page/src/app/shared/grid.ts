import { Component, input } from '@angular/core';

/** How many stand side by side at most; `two-wide` are boxes that need a wider screen for it. */
export type GridColumns = 'one' | 'two' | 'two-wide' | 'four';

/** Boxes in rows, as many as the screen has room for. */
@Component({
  selector: 'ul[appGrid]',
  template: '<ng-content />',
  styleUrl: './grid.css',
  host: { '[attr.data-columns]': 'columns()' },
})
export class Grid {
  readonly columns = input<GridColumns>('four');
}
