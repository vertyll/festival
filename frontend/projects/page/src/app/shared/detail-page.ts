import { Component, effect, inject, input } from '@angular/core';
import { PageTitle } from '@festival/shared/page-title';
import { Breadcrumb } from '@festival/shared/ui/breadcrumb';
import { Gallery } from './gallery';

/** A page of one thing: its pictures, and beside them its name and what there is to say of it. */
@Component({
  selector: 'app-detail-page',
  imports: [Breadcrumb, Gallery],
  templateUrl: './detail-page.html',
  styleUrl: './detail-page.css',
})
export class DetailPage {
  private readonly title = inject(PageTitle);

  readonly heading = input.required<string>();
  readonly pictures = input.required<readonly string[]>();

  /** The page of the list it is in; its name is already translated. */
  readonly listPath = input.required<string>();
  readonly listName = input.required<string>();

  constructor() {
    effect(() => this.nameThePage());
  }

  private nameThePage(): void {
    this.title.show(this.heading());
  }
}
