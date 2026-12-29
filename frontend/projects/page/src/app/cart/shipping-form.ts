import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { API } from '@festival/shared/api/api';
import { ShippingDetails } from '@festival/shared/api/order';
import { atMost, email, required, textControl } from '@festival/shared/forms/checks';
import { FormErrors } from '@festival/shared/forms/form-errors';
import { LIMITS } from '@festival/shared/forms/limits';
import { Formats } from '@festival/shared/i18n/formats';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe } from '@ngx-translate/core';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiCombobox } from '@vertyll/ui/select';
import { Busy } from '../shared/busy';

export type ShippingFormGroup = FormGroup<Record<keyof ShippingDetails, FormControl<string>>>;

const FIELDS: readonly { name: keyof ShippingDetails; label: string; type: string; autocomplete: string }[] = [
  { name: 'first_name', label: 'page.shipping.firstName', type: 'text', autocomplete: 'given-name' },
  { name: 'last_name', label: 'page.shipping.lastName', type: 'text', autocomplete: 'family-name' },
  { name: 'email', label: 'page.shipping.email', type: 'email', autocomplete: 'email' },
  { name: 'street', label: 'page.shipping.streetAddress', type: 'text', autocomplete: 'street-address' },
  { name: 'zip', label: 'page.shipping.postalCode', type: 'text', autocomplete: 'postal-code' },
  { name: 'city', label: 'page.shipping.city', type: 'text', autocomplete: 'address-level2' },
];

/** Where an order is to be sent, empty until the person's address is loaded. */
export function shippingForm(): ShippingFormGroup {
  return new FormGroup({
    first_name: textControl('', required, atMost(LIMITS.name)),
    last_name: textControl('', required, atMost(LIMITS.name)),
    email: textControl('', required, email),
    street: textControl('', required, atMost(LIMITS.street)),
    zip: textControl('', required, atMost(LIMITS.zip)),
    city: textControl('', required, atMost(LIMITS.name)),
    country_code: textControl('', required),
  });
}

/** The address of a signed-in person, begun with the one last saved. Its buttons stand inside it. */
@Component({
  selector: 'app-shipping-form',
  imports: [Busy, LoadFailure, ReactiveFormsModule, TranslatePipe, UiCombobox, UiField, UiInput],
  templateUrl: './shipping-form.html',
  styleUrl: './shipping-form.css',
})
export class ShippingForm {
  private readonly formats = inject(Formats);

  readonly form = input.required<ShippingFormGroup>();
  readonly errors = input.required<FormErrors>();

  /** The person sends the form, whether or not it is right. */
  readonly send = output();

  protected readonly fields = FIELDS;
  protected readonly countries = computed(() =>
    this.formats.countries().map(({ code, name }) => ({ value: code, label: name })),
  );
  protected readonly saved = httpResource<ShippingDetails | null>(() => `${API}/account/address`);

  constructor() {
    effect(() => this.fill());
  }

  private fill(): void {
    const address = this.saved.hasValue() ? this.saved.value() : null;
    if (address) {
      this.form().patchValue(address);
    }
  }
}
