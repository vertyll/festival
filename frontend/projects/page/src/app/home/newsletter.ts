import { Component, inject } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { email, textControl } from '@festival/shared/forms/checks';
import { FormErrors } from '@festival/shared/forms/form-errors';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiToasts } from '@vertyll/ui/toast';
import { UiLink } from '@vertyll/ui/typography';

/** Where a person would leave an address for the news. This is a demonstration: nothing is sent. */
@Component({
  selector: 'app-newsletter',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, UiButton, UiField, UiInput, UiLink],
  templateUrl: './newsletter.html',
  styleUrl: './newsletter.css',
})
export class Newsletter {
  private readonly toasts = inject(UiToasts);
  private readonly translate = inject(TranslateService);

  protected readonly form = new FormGroup({ email: textControl('', email) });
  protected readonly errors = new FormErrors(this.form);

  protected subscribe(): void {
    if (!this.errors.begin()) {
      return;
    }
    this.toasts.show({ text: this.translate.instant('page.newsletter.demo') });
    this.form.reset();
    this.errors.clear();
  }
}
