import { booleanAttribute, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiSpinner } from '@vertyll/ui/spinner';

/** In place of what is still loading: in the middle of the window when it is the whole page, of its part otherwise. */
@Component({
  selector: 'app-busy',
  imports: [TranslatePipe, UiSpinner],
  template: `<ui-spinner size="large" [label]="'common.loading' | translate" />`,
  styles: `
    :host {
      display: grid;
      place-items: center;
      min-height: 22rem;
    }

    :host(.page) {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
  `,
  host: { '[class.page]': 'page()' },
})
export class Busy {
  readonly page = input(false, { transform: booleanAttribute });
}
