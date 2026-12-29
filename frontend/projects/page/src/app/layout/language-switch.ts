import { Component, inject, linkedSignal } from '@angular/core';
import { Language, LANGUAGES } from '@festival/shared/api/language';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { LanguageChoice } from '@festival/shared/i18n/language-choice';
import { TranslatePipe } from '@ngx-translate/core';
import { UiSegment, UiSegmented } from '@vertyll/ui/segmented';

let nextId = 0;

/** The languages of the page, side by side. */
@Component({
  selector: 'app-language-switch',
  imports: [TranslatePipe, UiSegment, UiSegmented],
  template: `
    <ui-segmented [attr.aria-label]="'common.language.label' | translate">
      @for (language of languages; track language) {
        <input
          type="radio"
          uiSegment
          [name]="name"
          [attr.aria-label]="'common.language.short.' + language | translate"
          [checked]="language === chosen()"
          (change)="choose(language)"
        />
      }
    </ui-segmented>
  `,
})
export class LanguageSwitch {
  private readonly choice = inject(LanguageChoice);
  private readonly errors = inject(ErrorMessages);

  protected readonly languages = LANGUAGES;
  /** Its own, as the header and the menu may both show one. */
  protected readonly name = `language-${nextId++}`;
  /** The one pressed, taken back when the page could not change to it. */
  protected readonly chosen = linkedSignal(this.choice.current);

  protected choose(language: Language): void {
    this.chosen.set(language);
    this.choice.choose(language).subscribe({
      error: (error: unknown) => {
        this.chosen.set(this.choice.current());
        this.errors.show(error);
      },
    });
  }
}
