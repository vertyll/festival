import { Component, computed, input } from '@angular/core';

export type RichTag = 'b' | 'strong' | 'amount';

export interface RichSegment {
  readonly tag: RichTag | null;
  readonly text: string;
  readonly at: number;
}

const TAGGED = /<(b|strong|amount)>(.*?)<\/\1>/gs;

/** A text of the catalogue cut at its `<b>`, `<strong>` and `<amount>`, which stand side by side, never nested. */
export function richSegments(text: string): RichSegment[] {
  const segments: RichSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(TAGGED)) {
    if (match.index > last) {
      segments.push({ tag: null, text: text.slice(last, match.index), at: last });
    }
    segments.push({ tag: match[1] as RichTag, text: match[2] ?? '', at: match.index });
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    segments.push({ tag: null, text: text.slice(last), at: last });
  }
  return segments;
}

/** A translated text with a part that stands out. Its color, for an `<amount>`, is `--rich-text-amount-color`. */
@Component({
  selector: 'app-rich-text',
  template: `
    @for (segment of segments(); track segment.at) {
      @switch (segment.tag) {
        @case ('b') {
          <b>{{ segment.text }}</b>
        }
        @case ('strong') {
          <strong>{{ segment.text }}</strong>
        }
        @case ('amount') {
          <span>{{ segment.text }}</span>
        }
        @default {
          <ng-container>{{ segment.text }}</ng-container>
        }
      }
    }
  `,
  styles: `
    span {
      color: var(--rich-text-amount-color, inherit);
    }
  `,
})
export class RichText {
  /** Already translated. */
  readonly text = input.required<string>();

  protected readonly segments = computed(() => richSegments(this.text()));
}
