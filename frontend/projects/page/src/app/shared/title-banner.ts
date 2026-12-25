import { Component, input } from '@angular/core';

/** The picture at the top of a page, from edge to edge. What it says is said by the heading under it as well. */
@Component({
  selector: 'app-title-banner',
  template: '<img alt="" width="1920" height="450" [src]="picture()" />',
  styles: `
    :host {
      display: block;
      overflow: hidden;
    }

    img {
      display: block;
      width: 100%;
      height: auto;
      max-height: 325px;
      object-fit: cover;
    }
  `,
})
export class TitleBanner {
  /** Its address. */
  readonly picture = input.required<string>();
}
