import { Component, inject } from '@angular/core';
import { Stage } from '@festival/shared/api/types';
import { Formats } from '@festival/shared/i18n/formats';
import { ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-stages-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="stages" [nameOf]="nameOf" />`,
})
export class StagesPage {
  private readonly formats = inject(Formats);

  protected readonly nameOf = ({ name }: Stage) => this.formats.localized(name);
}
