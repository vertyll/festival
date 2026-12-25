import { HttpClient, HttpErrorResponse, httpResource, HttpStatusCode } from '@angular/common/http';
import { effect, inject, Signal, signal, untracked } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormErrors } from '@festival/shared/forms/form-errors';
import { TranslateService } from '@ngx-translate/core';
import { UiToasts } from '@vertyll/ui/toast';
import { finalize } from 'rxjs';
import { WayBack } from '../shared/way-back';
import { NEW, Resource, ResourceKind, urlOf } from './resource';

export interface ResourceEditorOptions<T extends Resource> {
  readonly kind: ResourceKind;
  /** The `<id>` of the address: `new` for something that is not there yet. */
  readonly id: Signal<string>;
  readonly form: FormGroup;
  readonly nameOf: (item: T) => string;
  /** Puts what the back end holds into the form. */
  readonly fill: (item: T) => void;
  /** What the form holds, as the back end takes it. */
  readonly request: () => object;
  /** Empties what a reset of the form leaves, such as the rows of a list in it. */
  readonly clear?: () => void;
  /** For a kind that the back end gives only as a list. */
  readonly fromList?: boolean;
}

/**
 * What every page that adds or changes something does alike: loads it, says what is wrong with the form, saves it and
 * goes back. Made where a page's component is.
 */
export class ResourceEditor<T extends Resource> {
  private readonly http = inject(HttpClient);
  private readonly wayBack = inject(WayBack);
  private readonly toasts = inject(UiToasts);
  private readonly translate = inject(TranslateService);

  readonly errors: FormErrors;
  readonly saving = signal(false);

  readonly item = httpResource<T>(() => this.address(), { parse: answer => this.pick(answer) });

  constructor(readonly options: ResourceEditorOptions<T>) {
    this.errors = new FormErrors(options.form);
    effect(() => this.fill());
  }

  isNew(): boolean {
    return this.options.id() === NEW;
  }

  save(): void {
    if (!this.errors.begin()) {
      return;
    }
    const { kind, id, request } = this.options;
    this.saving.set(true);
    (this.isNew() ? this.http.post(urlOf(kind), request()) : this.http.put(urlOf(kind, id()), request()))
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.toasts.show({ text: this.translate.instant('admin.editor.saved'), tone: 'success' });
          this.leave();
        },
        error: (error: unknown) => this.errors.take(error),
      });
  }

  leave(): void {
    this.wayBack.go(`/${this.options.kind}`);
  }

  private address(): string | undefined {
    const { kind, id, fromList } = this.options;
    if (this.isNew()) {
      return undefined;
    }
    return fromList ? urlOf(kind) : urlOf(kind, id());
  }

  private pick(answer: unknown): T {
    if (!this.options.fromList) {
      return answer as T;
    }
    const item = (answer as T[]).find(({ id }) => id === untracked(this.options.id));
    if (!item) {
      // The same as an answer that there is no such thing.
      throw new HttpErrorResponse({ status: HttpStatusCode.NotFound });
    }
    return item;
  }

  /** The page stays when the address goes from one thing to another, so what the form held has to go. */
  private fill(): void {
    if (this.isNew()) {
      this.options.form.reset();
      this.options.clear?.();
      this.errors.clear();
    } else if (this.item.hasValue()) {
      this.options.fill(this.item.value());
      this.errors.clear();
    }
  }
}
