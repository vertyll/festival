import { Pipe, PipeTransform } from '@angular/core';

/** The first of the pictures, or the one that says there is none. */
@Pipe({ name: 'firstPicture' })
export class FirstPicturePipe implements PipeTransform {
  transform(pictures: readonly string[]): string {
    return pictures[0] ?? '/images/no-image-found.webp';
  }
}
