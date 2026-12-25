import { computed, inject, type Provider, type Signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  provideUiDialogTexts,
  provideUiFilterBarTexts,
  provideUiLoadingTexts,
  provideUiPaginationTexts,
  provideUiPaginatorTexts,
  provideUiPreviewTexts,
} from '@vertyll/ui/texts';

type Translate = (key: string, params?: Record<string, unknown>) => string;

/** Texts that follow the language: they are read anew once its translations change. */
function translated<T>(read: (translate: Translate) => T): () => Signal<T> {
  return () => {
    const service = inject(TranslateService);
    return computed(() => read((key, params) => service.instant(key, params)));
  };
}

/** The texts of the library's components that are the same wherever they stand. */
export const uiTexts: Provider[] = [
  provideUiDialogTexts(translated(translate => ({ closeLabel: translate('common.close') }))),
  provideUiFilterBarTexts(
    translated(translate => ({
      filtersLabel: translate('common.filters.label'),
      clearAllLabel: translate('common.filters.clear'),
      doneLabel: translate('common.filters.show'),
      removeText: (filter: string) => translate('common.filters.remove', { filter }),
    })),
  ),
  provideUiLoadingTexts(translated(translate => ({ label: translate('common.loading') }))),
  provideUiPaginationTexts(
    translated(translate => ({
      previousLabel: translate('common.pagination.previous'),
      nextLabel: translate('common.pagination.next'),
    })),
  ),
  provideUiPaginatorTexts(
    translated(translate => ({
      firstLabel: translate('common.pagination.first'),
      previousLabel: translate('common.pagination.previous'),
      nextLabel: translate('common.pagination.next'),
      lastLabel: translate('common.pagination.last'),
      pageSizeLabel: translate('common.pagination.pageSize'),
      pageText: (page: number, pageCount: number) => translate('common.pagination.page', { page, pages: pageCount }),
    })),
  ),
  provideUiPreviewTexts(
    translated(translate => ({
      previousLabel: translate('common.picture.previous'),
      nextLabel: translate('common.picture.next'),
      zoomInLabel: translate('common.picture.larger'),
      zoomOutLabel: translate('common.picture.smaller'),
      positionText: (place: number, count: number) => `${place}/${count}`,
      noPreviewText: translate('common.picture.unavailable'),
      spaceKeyLabel: translate('common.picture.space'),
      spaceKeyText: (held: boolean) => translate(held ? 'common.picture.drag' : 'common.picture.hold'),
    })),
  ),
];
