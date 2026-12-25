import { Component, computed, input } from '@angular/core';
import { Failure } from '@festival/shared/forms/failure';
import { Breadcrumb } from '@festival/shared/ui/breadcrumb';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiFormActions } from '@vertyll/ui/form-layout';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiSkeleton } from '@vertyll/ui/skeleton';
import { Resource } from './resource';
import { ResourceEditor } from './resource-editor';

/** What is around the fields of every page that adds or changes something. It stands inside that page's `form`. */
@Component({
  selector: 'app-resource-form',
  imports: [Breadcrumb, Failure, LoadFailure, TranslatePipe, UiButton, UiFormActions, UiPageHeader, UiSkeleton],
  templateUrl: './resource-form.html',
  styleUrl: '../shared/narrow-page.css',
})
export class ResourceForm<T extends Resource> {
  readonly editor = input.required<ResourceEditor<T>>();

  protected readonly texts = computed(() => `admin.${this.editor().options.kind}`);
  protected readonly name = computed(() => {
    const { item, options } = this.editor();
    return item.hasValue() ? options.nameOf(item.value()) : '';
  });
}
