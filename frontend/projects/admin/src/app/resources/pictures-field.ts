import { HttpClient } from '@angular/common/http';
import { Component, forwardRef, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { API } from '@festival/shared/api/api';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroXMark } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiFileDrop } from '@vertyll/ui/file-drop';
import {
  moveWithin,
  UiSortable,
  UiSortableHandle,
  UiSortableItem,
  UiSortMove,
  UiSortPlace,
} from '@vertyll/ui/sortable';
import { UiSpinner } from '@vertyll/ui/spinner';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiText } from '@vertyll/ui/typography';
import { finalize } from 'rxjs';

/** The pictures of something, in the order they are shown; the first is the one a list shows. */
@Component({
  selector: 'app-pictures-field',
  imports: [
    NgIcon,
    TranslatePipe,
    UiButton,
    UiFileDrop,
    UiSortable,
    UiSortableHandle,
    UiSortableItem,
    UiSpinner,
    UiText,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroXMark })],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PicturesField), multi: true }],
  templateUrl: './pictures-field.html',
  styleUrl: './pictures-field.css',
})
export class PicturesField implements ControlValueAccessor {
  private readonly http = inject(HttpClient);
  private readonly errors = inject(ErrorMessages);
  private readonly translate = inject(TranslateService);

  /** What is wrong with them; already translated. */
  readonly error = input<string>();

  protected readonly pictures = signal<readonly string[]>([]);
  protected readonly uploading = signal(false);
  protected readonly positionText = ({ index }: UiSortPlace, count: number): string =>
    this.translate.instant('admin.pictures.position', { number: index + 1, count });

  private changed: (pictures: readonly string[]) => void = () => undefined;

  writeValue(pictures: readonly string[]): void {
    this.pictures.set(pictures);
  }

  registerOnChange(changed: (pictures: readonly string[]) => void): void {
    this.changed = changed;
  }

  registerOnTouched(): void {
    // What is wrong is said once the form is sent, not once a field was left.
  }

  protected upload(files: readonly File[]): void {
    const body = new FormData();
    files.forEach(file => body.append('files', file));
    this.uploading.set(true);
    this.http
      .post<{ urls: string[] }>(`${API}/admin/media`, body)
      .pipe(finalize(() => this.uploading.set(false)))
      .subscribe({
        next: ({ urls }) => this.change([...this.pictures(), ...urls]),
        error: (error: unknown) => this.errors.show(error),
      });
  }

  protected move(move: UiSortMove): void {
    this.change(moveWithin(this.pictures(), move));
  }

  protected remove(picture: string): void {
    this.change(this.pictures().filter(other => other !== picture));
  }

  private change(pictures: readonly string[]): void {
    this.pictures.set(pictures);
    this.changed(pictures);
  }
}
