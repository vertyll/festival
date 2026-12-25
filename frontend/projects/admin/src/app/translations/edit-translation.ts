import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Language, LANGUAGES, Translation } from '@festival/shared/api/types';
import { Message } from '@festival/shared/errors/api-error';
import { Messages } from '@festival/shared/errors/messages';
import { Failure } from '@festival/shared/forms/failure';
import { Refusal } from '@festival/shared/forms/refusal';
import { IcuPattern } from '@festival/shared/i18n/icu-pattern';
import { LanguageChoice } from '@festival/shared/i18n/language-choice';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiToasts } from '@vertyll/ui/toast';
import { finalize, Observable, switchMap } from 'rxjs';
import { urlOfTranslation } from './translation';

const EXAMPLES: Record<Language, string> = {
  pl: '{count, plural, one {# sztuka} few {# sztuki} many {# sztuk} other {# sztuki}}',
  en: '{count, plural, one {# item} other {# items}}',
};

/** Words one text in both languages, or gives it back its default; closes with `true` once it is kept. */
@Component({
  selector: 'app-edit-translation',
  imports: [Failure, ReactiveFormsModule, TranslatePipe, UiButton, UiDialog, UiField, UiInput],
  templateUrl: './edit-translation.html',
  styleUrl: './edit-translation.css',
})
export class EditTranslation {
  private readonly http = inject(HttpClient);
  private readonly toasts = inject(UiToasts);
  private readonly translate = inject(TranslateService);
  private readonly messages = inject(Messages);
  private readonly language = inject(LanguageChoice);

  protected readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly translation = inject<Translation>(DIALOG_DATA);
  protected readonly example = EXAMPLES[this.language.current()];
  protected readonly languages = LANGUAGES;

  protected readonly saving = signal(false);
  protected readonly resetting = signal(false);
  protected readonly refusal = new Refusal();
  private readonly tried = signal(false);

  protected readonly form = new FormGroup({
    pl: new FormControl(this.translation.messages.pl, { nonNullable: true }),
    en: new FormControl(this.translation.messages.en, { nonNullable: true }),
  });

  private readonly url = urlOfTranslation(this.translation);

  protected hasDefault(language: Language): boolean {
    return this.translation.defaults[language] !== '';
  }

  protected errorOf(language: Language): string | undefined {
    if (!this.tried()) {
      return undefined;
    }
    const message = this.mistakeIn(language) ?? this.refusal.of(`messages.${language}`);
    return message && this.messages.textOf(message);
  }

  protected save(): void {
    this.tried.set(true);
    if (this.languages.every(language => !this.mistakeIn(language))) {
      const { pl, en } = this.form.getRawValue();
      const messages = { pl: pl.trim() && pl, en: en.trim() && en };
      this.saving.set(true);
      this.keep(this.http.put(this.url, { messages }), 'admin.translations.saved');
    }
  }

  protected reset(): void {
    this.resetting.set(true);
    this.keep(this.http.delete(`${this.url}/customization`), 'admin.translations.resetDone');
  }

  /** What is wrong with the text, by the rules the back end keeps too, so a text it would refuse is not sent. */
  private mistakeIn(language: Language): Message | undefined {
    const { value } = this.form.controls[language];
    if (!value.trim()) {
      return this.hasDefault(language) ? { code: 'validation.required' } : undefined;
    }
    const pattern = IcuPattern.parse(value, language);
    if (!pattern) {
      return { code: 'validation.icu' };
    }
    const forms = pattern.requiredPluralForms();
    if (forms) {
      return { code: 'errors.translation.pluralForms', args: { language, forms } };
    }
    const known = this.knownArguments();
    const unknown = [...pattern.arguments()].filter(name => !known.has(name));
    return unknown.length > 0
      ? { code: 'errors.translation.unknownPlaceholders', args: { language, placeholders: unknown.join(', ') } }
      : undefined;
  }

  /** The code fills in the same arguments whatever the language, so those of both defaults are known in each. */
  private knownArguments(): Set<string> {
    const patterns = this.languages.map(language => IcuPattern.parse(this.translation.defaults[language], language));
    return new Set(patterns.flatMap(pattern => [...(pattern?.arguments() ?? [])]));
  }

  private keep(change: Observable<unknown>, done: string): void {
    this.refusal.clear();
    change
      .pipe(
        switchMap(() => this.language.reload()),
        finalize(() => {
          this.saving.set(false);
          this.resetting.set(false);
        }),
      )
      .subscribe({
        next: () => {
          this.dialog.close(true);
          this.toasts.show({ text: this.translate.instant(done), tone: 'success' });
        },
        error: (error: unknown) => this.refusal.take(error),
      });
  }
}
