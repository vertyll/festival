import { Component, input } from '@angular/core';
import { LegalDocument, LegalText } from '@festival/shared/legal/legal-text';
import { TranslatePipe } from '@ngx-translate/core';
import { UiPageHeader } from '@vertyll/ui/layout';

/** The terms or the privacy policy, which anybody may read. */
@Component({
  selector: 'app-legal-page',
  imports: [LegalText, TranslatePipe, UiPageHeader],
  template: `
    <ui-page-header [heading]="'legal.' + document() + '.title' | translate">
      {{ 'legal.lastModified' | translate }}: {{ 'legal.' + document() + '.lastModified' | translate }}
    </ui-page-header>
    <app-legal-text [document]="document()" />
  `,
  styles: `
    :host {
      display: grid;
      gap: 1.5rem;
      max-width: 44rem;
      margin-inline: auto;
    }
  `,
})
export class LegalPage {
  /** Which document it is, from the route. */
  readonly document = input.required<LegalDocument>();
}
