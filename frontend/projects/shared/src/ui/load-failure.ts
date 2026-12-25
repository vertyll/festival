import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { isNotFound } from '../errors/api-error';
import { NotFound } from './not-found';

/** In place of a page that could not be loaded: that there is no such thing, or that it can be tried again. */
@Component({
  selector: 'app-load-failure',
  imports: [NotFound, TranslatePipe, UiButton, UiEmptyState],
  template: `
    @if (missing()) {
      <app-not-found [heading]="missingHeading()" />
    } @else {
      <ui-empty-state role="alert" [heading]="'common.loadFailure.title' | translate">
        <p>{{ 'common.loadFailure.hint' | translate }}</p>
        <button uiButton type="button" (click)="retry.emit()">{{ 'common.loadFailure.retry' | translate }}</button>
      </ui-empty-state>
    }
  `,
})
export class LoadFailure {
  readonly error = input.required<unknown>();

  /** What is missing when there is no such thing, as a key of the catalogue. */
  readonly missingHeading = input('common.notFound.title');

  readonly retry = output();

  protected readonly missing = computed(() => isNotFound(this.error()));
}
