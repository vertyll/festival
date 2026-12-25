import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { UiDialog, UiDialogs } from '@vertyll/ui/dialog';
import { UiPreview, UiPreviewFile } from '@vertyll/ui/preview';

export interface PicturesShown {
  /** What they show; already translated. */
  readonly name: string;
  readonly pictures: readonly string[];
  /** The one to begin with, from 0. */
  readonly index: number;
}

/** Pictures over the page, one by one, each made larger as wanted. */
@Component({
  selector: 'app-picture-dialog',
  imports: [UiDialog, UiPreview],
  template: `
    <ui-dialog [heading]="data.name">
      <ui-preview wheelZoom [files]="files" [(index)]="index" />
    </ui-dialog>
  `,
  styles: `
    ui-preview {
      --ui-button-background: transparent;
      --ui-button-background-hover: var(--festival-smoke);
    }
  `,
})
export class PictureDialog {
  protected readonly data = inject<PicturesShown>(DIALOG_DATA);
  // Every picture of the festival is one the preview shows by itself, whatever its address ends with.
  protected readonly files: readonly UiPreviewFile[] = this.data.pictures.map(url => ({
    name: this.data.name,
    url,
    ending: 'webp',
  }));
  protected readonly index = signal(this.data.index);
}

export function showPictures(dialogs: UiDialogs, data: PicturesShown): void {
  dialogs.open(PictureDialog, { data, width: '60rem' });
}
