import { HttpClient, httpResource } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { API } from '@festival/shared/api/api';
import { ShopSettings } from '@festival/shared/api/shop-settings';
import { decimalOf, shippingPrice, textControl } from '@festival/shared/forms/checks';
import { Failure } from '@festival/shared/forms/failure';
import { FormErrors } from '@festival/shared/forms/form-errors';
import { RichText } from '@festival/shared/i18n/rich-text';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiCheckbox, UiChoice } from '@vertyll/ui/choice';
import { UiField, UiInput, UiInputGroup } from '@vertyll/ui/field';
import { UiFormActions, UiFormGrid, UiFormSection } from '@vertyll/ui/form-layout';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiSkeleton } from '@vertyll/ui/skeleton';
import { UiToasts } from '@vertyll/ui/toast';
import { UiText } from '@vertyll/ui/typography';
import { finalize } from 'rxjs';

const URL = `${API}/admin/settings`;

/** How the shop works: what the delivery costs, and whether a buyer sees how much is left. */
@Component({
  selector: 'app-settings-page',
  imports: [
    Failure,
    LoadFailure,
    ReactiveFormsModule,
    RichText,
    TranslatePipe,
    UiButton,
    UiCheckbox,
    UiChoice,
    UiField,
    UiFormActions,
    UiFormGrid,
    UiFormSection,
    UiInput,
    UiInputGroup,
    UiPageHeader,
    UiSkeleton,
    UiText,
  ],
  templateUrl: './settings-page.html',
  styleUrl: '../shared/narrow-page.css',
})
export class SettingsPage {
  private readonly http = inject(HttpClient);
  private readonly toasts = inject(UiToasts);
  private readonly translate = inject(TranslateService);

  protected readonly settings = httpResource<ShopSettings>(() => URL);
  protected readonly saving = signal(false);

  protected readonly form = new FormGroup({
    shipping_price: textControl('', shippingPrice),
    stock_visible: new FormControl(false, { nonNullable: true }),
    variant_stock_visible: new FormControl(false, { nonNullable: true }),
  });
  protected readonly errors = new FormErrors(this.form);

  constructor() {
    effect(() => this.fill());
  }

  protected save(): void {
    if (!this.errors.begin() || !this.settings.hasValue()) {
      return;
    }
    const { shipping_price: amount, ...rest } = this.form.getRawValue();
    const { currency } = this.settings.value().shipping_price;
    this.saving.set(true);
    this.http
      .put<ShopSettings>(URL, { ...rest, shipping_price: { amount: decimalOf(amount), currency } })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.toasts.show({ text: this.translate.instant('admin.settings.saved'), tone: 'success' });
          this.settings.reload();
        },
        error: (error: unknown) => this.errors.take(error),
      });
  }

  private fill(): void {
    if (this.settings.hasValue()) {
      const {
        shipping_price: { amount },
        stock_visible,
        variant_stock_visible,
      } = this.settings.value();
      this.form.setValue({ shipping_price: amount.toFixed(2), stock_visible, variant_stock_visible });
    }
  }
}
