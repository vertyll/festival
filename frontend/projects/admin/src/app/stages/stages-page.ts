import { Component } from '@angular/core';
import { Stage } from '@festival/shared/api/stage';
import { ResourceList } from '../resources/resource-list';

@Component({
  selector: 'app-stages-page',
  imports: [ResourceList],
  template: `<app-resource-list kind="stages" [nameOf]="nameOf" />`,
})
export class StagesPage {
  protected readonly nameOf = ({ name }: Stage) => name;
}
