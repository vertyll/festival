import { Component, inject } from '@angular/core';
import { LANGUAGES } from '@festival/shared/api/types';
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
          [checked]="language === choice.current()"
          (change)="choice.choose(language)"
        />
      }
    </ui-segmented>
  `,
})
export class LanguageSwitch {
  protected readonly choice = inject(LanguageChoice);
  protected readonly languages = LANGUAGES;
  /** Its own, as the header and the menu may both show one. */
  protected readonly name = `language-${nextId++}`;
}
