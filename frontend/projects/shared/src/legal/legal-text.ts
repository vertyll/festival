import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiHeading, UiLink } from '@vertyll/ui/typography';
import { EmailLinksPipe } from './email-links';

/**
 * How many sections each document has: a heading and a paragraph, `h<n>` and `p<n>` of it in the catalogue. A document
 * of one section is a paragraph alone.
 */
const SECTIONS = { privacyPolicy: 8, termsOfUse: 6, regulations: 1, bagPolicy: 1 } as const;

export type LegalDocument = keyof typeof SECTIONS;

/** The text of a legal document, under the heading that its page gives it. */
@Component({
  selector: 'app-legal-text',
  imports: [EmailLinksPipe, TranslatePipe, UiHeading, UiLink],
  templateUrl: './legal-text.html',
  styleUrl: './legal-text.css',
})
export class LegalText {
  readonly document = input.required<LegalDocument>();

  protected readonly key = computed(() => `legal.${this.document()}`);
  protected readonly sections = computed(() =>
    Array.from({ length: SECTIONS[this.document()] }, (_, index) => index + 1),
  );
}
