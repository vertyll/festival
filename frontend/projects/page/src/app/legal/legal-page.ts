import { Component, input } from '@angular/core';
import { LegalDocument, LegalText } from '@festival/shared/legal/legal-text';
import { TranslatePipe } from '@ngx-translate/core';
import { UiText } from '@vertyll/ui/typography';

/** A policy or the rules, in the words of the catalogue. */
@Component({
  selector: 'app-legal-page',
  imports: [LegalText, TranslatePipe, UiText],
  template: `
    <h1 class="festival-title">{{ 'legal.' + document() + '.heading' | translate }}</h1>
    <p uiText tone="muted">
      {{ 'legal.lastModified' | translate }}: {{ 'legal.' + document() + '.lastModified' | translate }}
    </p>
    <app-legal-text [document]="document()" />
  `,
  styles: `
    :host {
      display: block;
      max-width: 800px;
      margin: 0 auto;
      padding: 50px 1.5rem 0;
    }

    p {
      margin: 0.75rem 0 1.5rem;
      text-align: center;
    }
  `,
})
export class LegalPage {
  /** Which document it is, from the route. */
  readonly document = input.required<LegalDocument>();
}
