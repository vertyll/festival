import { Component, input } from '@angular/core';
import { UiText } from '@vertyll/ui/typography';
import { Message } from '../errors/api-error';
import { MessagePipe } from '../errors/messages';

/** Says why what the person did could not be done, once there is something to say. */
@Component({
  selector: 'app-failure',
  imports: [MessagePipe, UiText],
  template: `
    @if (failure(); as failure) {
      <p uiText tone="danger" role="alert">{{ failure | message }}</p>
    }
  `,
  styles: `
    p {
      margin: 0;
    }
  `,
})
export class Failure {
  readonly failure = input.required<Message | undefined>();
}
