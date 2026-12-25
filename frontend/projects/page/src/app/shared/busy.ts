import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiSpinner } from '@vertyll/ui/spinner';

/** In place of what is still loading. */
@Component({
  selector: 'app-busy',
  imports: [TranslatePipe, UiSpinner],
  template: `<ui-spinner size="large" [label]="'common.loading' | translate" />`,
  styles: `
    :host {
      display: grid;
      place-items: center;
      padding: 4rem 0;
    }
  `,
})
export class Busy {}
