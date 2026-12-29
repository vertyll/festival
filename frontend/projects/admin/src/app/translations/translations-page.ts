import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { LANGUAGES } from '@festival/shared/api/language';
import { Translation, TranslationImportResult } from '@festival/shared/api/translation';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { DateTextPipe } from '@festival/shared/i18n/formats';
import { LanguageChoice } from '@festival/shared/i18n/language-choice';
import { latest } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroArrowDownTray,
  heroArrowUpTray,
  heroEllipsisVertical,
  heroLockClosed,
  heroPencilSquare,
} from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiCheckbox } from '@vertyll/ui/choice';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiFilter, UiFilterBar } from '@vertyll/ui/filter';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiLoading } from '@vertyll/ui/loading';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { queryListSignal, querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import {
  rowSelection,
  UiTable,
  UiTableActions,
  UiTableBar,
  UiTableCell,
  UiTableRow,
  UiTableSticky,
} from '@vertyll/ui/table';
import { UiToasts } from '@vertyll/ui/toast';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { finalize, firstValueFrom } from 'rxjs';
import { pageQuery } from '../shared/page-query';
import { pageOf } from '../shared/paged';
import { Paginator } from '../shared/paginator';
import { RowsSkeleton } from '../shared/rows-skeleton';
import { SearchField } from '../shared/search-field';
import { EditTranslation } from './edit-translation';
import { RejectedImport } from './rejected-import';
import {
  CHANGED,
  isCustomized,
  matching,
  MISSING,
  OUTDATED,
  rejectionsOf,
  SHOWN,
  urlOfTranslation,
} from './translation';

const TRANSLATIONS = `${API}/admin/translations`;

/** The texts of the application, which an administrator may word differently unless they are locked. */
@Component({
  selector: 'app-translations-page',
  imports: [
    DateTextPipe,
    LoadFailure,
    NgIcon,
    Paginator,
    RowsSkeleton,
    SearchField,
    TranslatePipe,
    UiBadge,
    UiButton,
    UiCheckbox,
    UiEmptyState,
    UiFilter,
    UiFilterBar,
    UiLoading,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiPageHeader,
    UiScrollArea,
    UiTable,
    UiTableActions,
    UiTableBar,
    UiTableCell,
    UiTableRow,
    UiTableSticky,
    UiTooltip,
  ],
  viewProviders: [
    provideIcons({ heroArrowDownTray, heroArrowUpTray, heroEllipsisVertical, heroLockClosed, heroPencilSquare }),
  ],
  templateUrl: './translations-page.html',
  styleUrl: './translations-page.css',
})
export class TranslationsPage {
  private readonly http = inject(HttpClient);
  private readonly dialogs = inject(UiDialogs);
  private readonly toasts = inject(UiToasts);
  private readonly errors = inject(ErrorMessages);
  private readonly language = inject(LanguageChoice);
  private readonly translate = inject(TranslateService);

  protected readonly languages = LANGUAGES;
  protected readonly find = querySignal('find', { replaceUrl: true });
  protected readonly show = queryListSignal('show', { isValid: value => SHOWN.includes(value) });
  protected readonly paging = pageQuery();
  protected readonly showOptions = computed(() => [
    { value: CHANGED, label: this.translate.instant('admin.translations.customized') as string },
    { value: MISSING, label: this.translate.instant('admin.translations.missing') as string },
    { value: OUTDATED, label: this.translate.instant('admin.translations.outdated.label') as string },
  ]);

  /** All at once: the catalogue is bounded by the code, and the page searches it in both languages as one types. */
  protected readonly resource = httpResource<Translation[]>(() => TRANSLATIONS, { parse: entriesOf });
  private readonly all = latest(this.resource);
  protected readonly found = computed(() => {
    const all = this.all();
    return all && matching(all, this.find(), this.show()[0]);
  });
  protected readonly rows = pageOf(this.found, this.paging);

  /** Only a changed text has a default to go back to. */
  protected readonly changed = computed(() =>
    this.rows()
      .filter(isCustomized)
      .map(({ key }) => key),
  );
  protected readonly isCustomized = isCustomized;
  protected readonly selection = rowSelection(this.changed);

  protected readonly exportUrl = `${TRANSLATIONS}/export`;
  protected readonly spreadsheets = '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  protected readonly importing = signal(false);

  protected search(text: string): void {
    if (text !== this.find()) {
      this.find.set(text);
      this.paging.set(1);
    }
  }

  protected choose(show: readonly string[]): void {
    this.show.set(show);
    this.paging.set(1);
  }

  protected edit(translation: Translation): void {
    // Each language is saved while the dialog is open, and it can be closed in many ways.
    this.dialogs
      .open(EditTranslation, { data: translation, width: '40rem' })
      .closed.subscribe(() => this.resource.reload());
  }

  /** Takes the texts from a spreadsheet; the back end keeps all of it or, when anything in it is wrong, nothing. */
  protected import(input: HTMLInputElement): void {
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const body = new FormData();
    body.append('file', file);
    // Emptied, so that the same file can be chosen again once it was corrected.
    input.value = '';
    this.importing.set(true);
    this.http
      .post<TranslationImportResult>(`${TRANSLATIONS}/imports`, body)
      .pipe(finalize(() => this.importing.set(false)))
      .subscribe({
        next: ({ updated, unchanged }) => {
          const text = this.translate.instant('admin.translations.spreadsheet.summary', { updated, unchanged });
          this.toasts.show({ text, tone: 'success' });
          this.language.reload().subscribe();
          this.resource.reload();
        },
        error: (error: unknown) => {
          const rejections = rejectionsOf(error);
          if (rejections.length > 0) {
            this.dialogs.open(RejectedImport, { data: rejections, width: '64rem' });
          } else {
            this.errors.show(error);
          }
        },
      });
  }

  /** Asks once, then gives the chosen texts back their defaults, one after another up to the first refusal. */
  protected async restoreChosen(): Promise<void> {
    const chosen = this.rows().filter(({ key }) => this.selection.ids().has(key));
    const confirmed = await this.dialogs.confirm({
      heading: this.translate.instant('admin.translations.resetChosen.title'),
      text: this.translate.instant('admin.translations.resetChosen.confirm', { count: chosen.length }),
      confirmLabel: this.translate.instant('admin.translations.reset'),
      cancelLabel: this.translate.instant('admin.actions.cancel'),
    });
    if (!confirmed) {
      return;
    }
    try {
      for (const translation of chosen) {
        for (const { language } of translation.translations.filter(({ customized }) => customized)) {
          await firstValueFrom(this.http.delete(urlOfTranslation(translation, language)));
        }
      }
      this.toasts.show({ text: this.translate.instant('admin.translations.resetChosen.done'), tone: 'success' });
    } catch (error) {
      this.errors.show(error);
    }
    // Those before a refusal are back at their defaults too.
    this.language.reload().subscribe();
    this.resource.reload();
  }
}
