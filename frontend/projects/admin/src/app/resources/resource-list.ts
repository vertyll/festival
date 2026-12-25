import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pagination } from '@festival/shared/api/page-of';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { stayWithinPages } from '@festival/shared/ui/page-number';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowPath, heroPencilSquare, heroPlus, heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiFilterBar } from '@vertyll/ui/filter';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiLoading } from '@vertyll/ui/loading';
import { querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiTable, UiTableActions, UiTableBar, UiTableCell, UiTableSticky } from '@vertyll/ui/table';
import { UiToasts } from '@vertyll/ui/toast';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiLink } from '@vertyll/ui/typography';
import { firstValueFrom } from 'rxjs';
import { pageQuery } from '../shared/page-query';
import { contains, pageOf } from '../shared/paged';
import { Paginator } from '../shared/paginator';
import { RowsSkeleton } from '../shared/rows-skeleton';
import { SearchField } from '../shared/search-field';
import { Resource, ResourceKind, urlOf } from './resource';

/** What a list shows of each thing beside its name. */
export interface ResourceColumn<T> {
  /** A key of the catalogue. */
  readonly header: string;
  readonly text: (item: T) => string | null | undefined;
  readonly number?: boolean;
}

/** A list the back end sends whole, or a page of it. */
interface ListOf<T> {
  readonly items: readonly T[];
  readonly pagination?: Pagination;
}

/** All the things of one kind, found by name, with the way to change, add and delete them. */
@Component({
  selector: 'app-resource-list',
  imports: [
    LoadFailure,
    NgIcon,
    Paginator,
    RouterLink,
    RowsSkeleton,
    SearchField,
    TranslatePipe,
    UiButton,
    UiEmptyState,
    UiFilterBar,
    UiLink,
    UiLoading,
    UiPageHeader,
    UiScrollArea,
    UiTable,
    UiTableActions,
    UiTableBar,
    UiTableCell,
    UiTableSticky,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroArrowPath, heroPencilSquare, heroPlus, heroTrash })],
  templateUrl: './resource-list.html',
  styleUrl: './resource-list.css',
})
export class ResourceList<T extends Resource> {
  private readonly http = inject(HttpClient);
  private readonly dialogs = inject(UiDialogs);
  private readonly toasts = inject(UiToasts);
  private readonly errors = inject(ErrorMessages);
  private readonly translate = inject(TranslateService);

  readonly kind = input.required<ResourceKind>();
  readonly nameOf = input.required<(item: T) => string>();
  readonly columns = input<readonly ResourceColumn<T>[]>([]);

  /** The picture beside the name, for a kind that has them. */
  readonly pictureOf = input<(item: T) => string | undefined>();

  /** Whether the back end finds and pages the things, as there can be many of the kind. */
  readonly paged = input(false);

  protected readonly find = querySignal('find', { replaceUrl: true });
  protected readonly paging = pageQuery();

  protected readonly items = translatedResource<ListOf<T>>(() => {
    const url = urlOf(this.kind());
    if (!this.paged()) {
      return url;
    }
    const term = this.find().trim();
    return { url, params: { page: this.paging.page() - 1, size: this.paging.size(), ...(term && { term }) } };
  });
  private readonly list = latest(this.items);
  private readonly found = computed(() => {
    const list = this.list();
    return list?.pagination ? list.items : list?.items.filter(item => contains(this.nameOf()(item), this.find()));
  });
  private readonly foundPage = pageOf(this.found, this.paging);
  protected readonly rows = computed(() => (this.list()?.pagination ? this.list()?.items : this.foundPage()));

  /** How many there are in all; nothing until they are loaded. */
  protected readonly total = computed(() => this.list()?.pagination?.total ?? this.found()?.length);

  constructor() {
    stayWithinPages(this.paging, () => this.list()?.pagination?.totalPages);
  }

  protected search(text: string): void {
    if (text !== this.find()) {
      this.find.set(text);
      this.paging.set(1);
    }
  }

  protected async delete(item: T): Promise<void> {
    const name = this.nameOf()(item);
    const confirmed = await this.dialogs.confirm({
      heading: this.translate.instant('admin.deletion.title'),
      text: this.translate.instant('admin.deletion.question', { name }),
      confirmLabel: this.translate.instant('admin.actions.delete'),
      cancelLabel: this.translate.instant('admin.actions.cancel'),
      tone: 'danger',
    });
    if (!confirmed) {
      return;
    }
    try {
      await firstValueFrom(this.http.delete(urlOf(this.kind(), item.id)));
      this.toasts.show({ text: this.translate.instant('admin.deletion.done', { name }), tone: 'success' });
      this.items.reload();
    } catch (error) {
      this.errors.show(error);
    }
  }
}
