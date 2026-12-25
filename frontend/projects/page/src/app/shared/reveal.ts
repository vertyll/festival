import { Component, computed, inject, input, signal } from '@angular/core';
import { UiInView } from '@vertyll/ui/directives';

/** After how many boxes the delays begin anew, so that nobody waits for the end of a long list. */
const DELAYED = 8;

/** A box of a grid that rises into place once it comes into view, each a little after the one before it. */
@Component({
  selector: 'li[appReveal]',
  template: '<ng-content />',
  styleUrl: './reveal.css',
  hostDirectives: [UiInView],
  host: { '[class.shown]': 'shown()', '[style.transition-delay.ms]': 'delay()' },
})
export class Reveal {
  /** Its place in the grid, from 0. */
  readonly appReveal = input.required<number>();

  protected readonly shown = signal(false);
  protected readonly delay = computed(() => (this.appReveal() % DELAYED) * 50);

  constructor() {
    inject(UiInView).uiInView.subscribe(inView => {
      if (inView) {
        this.shown.set(true);
      }
    });
  }
}
