import { booleanAttribute, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiSlide, UiSlides } from '@vertyll/ui/slides';
import { showPictures } from './picture-dialog';

/**
 * The pictures of one thing: one large, the others small under it or, where the large one fills its room, turned to one
 * after another. The large one opens over the page.
 */
@Component({
  selector: 'app-gallery',
  imports: [TranslatePipe, UiSlide, UiSlides],
  templateUrl: './gallery.html',
  styleUrl: './gallery.css',
  host: { '[class.filled]': 'filled()' },
})
export class Gallery {
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(UiDialogs);

  readonly pictures = input.required<readonly string[]>();

  /** What they show; already translated. */
  readonly name = input.required<string>();

  /** Whether the large picture takes all the room it is given. */
  readonly filled = input(false, { transform: booleanAttribute });

  protected readonly index = linkedSignal({ source: this.pictures, computation: () => 0 });
  protected readonly shown = computed(() => this.pictures()[this.index()]);

  protected readonly slideLabel = (number: number): string => this.translate.instant('page.gallery.show', { number });

  protected enlarge(): void {
    showPictures(this.dialogs, { name: this.name(), pictures: this.pictures(), index: this.index() });
  }
}
