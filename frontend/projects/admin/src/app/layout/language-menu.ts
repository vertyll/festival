import { Component, inject } from '@angular/core';
import { Language, LANGUAGES } from '@festival/shared/api/language';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { LanguageChoice } from '@festival/shared/i18n/language-choice';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroGlobeAlt } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiTopBarAction } from '@vertyll/ui/top-bar';

/** The language the panel is shown in. */
@Component({
  selector: 'app-language-menu',
  imports: [NgIcon, TranslatePipe, UiMenu, UiMenuItem, UiMenuTrigger, UiTooltip, UiTopBarAction],
  viewProviders: [provideIcons({ heroGlobeAlt })],
  templateUrl: './language-menu.html',
})
export class LanguageMenu {
  private readonly errors = inject(ErrorMessages);
  protected readonly choice = inject(LanguageChoice);
  protected readonly languages = LANGUAGES;

  protected choose(language: Language): void {
    this.choice.choose(language).subscribe({ error: (error: unknown) => this.errors.show(error) });
  }
}
