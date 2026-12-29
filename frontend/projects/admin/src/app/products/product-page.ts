import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { API } from '@festival/shared/api/api';
import { Attribute } from '@festival/shared/api/attribute';
import { Category } from '@festival/shared/api/category';
import { entriesOf } from '@festival/shared/api/entries-of';
import { ProductForm, ProductOption, ProductOptionForm, ProductRequest } from '@festival/shared/api/product';
import { ShopSettings } from '@festival/shared/api/shop-settings';
import {
  decimalOf,
  localizedGroup,
  optionalLocalizedGroup,
  picturesCheck,
  price,
  textControl,
} from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { textsOf, translationsOf } from '@festival/shared/forms/translations';
import { Formats } from '@festival/shared/i18n/formats';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { selectionOf } from '@festival/shared/shop/selection';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiField, UiInput, UiInputGroup } from '@vertyll/ui/field';
import { UiFormGrid, UiFormSection } from '@vertyll/ui/form-layout';
import { UiSelect } from '@vertyll/ui/select';
import { UiText } from '@vertyll/ui/typography';
import { LocalizedField } from '../resources/localized-field';
import { PicturesField } from '../resources/pictures-field';
import { urlOf } from '../resources/resource';
import { ResourceEditor } from '../resources/resource-editor';
import { ResourceForm } from '../resources/resource-form';
import { ProductOptions } from './product-options';
import { optionsCheck, VariantGroup, variantGroup, variantGroupsFor, variantsOf } from './variants';

@Component({
  selector: 'app-product-page',
  imports: [
    LocalizedField,
    PicturesField,
    ProductOptions,
    ReactiveFormsModule,
    ResourceForm,
    TranslatePipe,
    UiField,
    UiFormGrid,
    UiFormSection,
    UiInput,
    UiInputGroup,
    UiSelect,
    UiText,
  ],
  templateUrl: './product-page.html',
})
export class ProductPage {
  private readonly formats = inject(Formats);
  private readonly translate = inject(TranslateService);

  /** From the address; `new` for one to be added. */
  readonly id = input.required<string>();

  protected readonly form = new FormGroup({
    name: localizedGroup(LIMITS.name),
    categoryId: new FormControl('', { nonNullable: true }),
    price: textControl('', price),
    description: optionalLocalizedGroup(LIMITS.description),
    images: new FormControl<string[]>([], { nonNullable: true, validators: picturesCheck }),
    options: new FormControl<ProductOptionForm[]>([], { nonNullable: true, validators: optionsCheck }),
    variants: new FormArray<VariantGroup>(variantGroupsFor([], [])),
  });
  protected readonly editor = new ResourceEditor<ProductForm>({
    kind: 'products',
    id: this.id,
    form: this.form,
    nameOf: ({ translations }) => this.formats.inLanguage(translations)?.name ?? '',
    fill: product => this.fill(product),
    request: () => this.request(),
    clear: () => this.form.setControl('variants', new FormArray(variantGroupsFor([], []))),
  });

  private readonly settings = httpResource<ShopSettings>(() => `${API}/admin/settings`);
  /** The one every price is in; nothing until it is known, and the back end then refuses the price. */
  protected readonly currency = computed(() =>
    this.settings.hasValue() ? this.settings.value().shipping_price.currency : '',
  );

  private readonly categories = translatedResource<Category[]>(() => urlOf('categories'), { parse: entriesOf });
  protected readonly categoryOptions = computed(() => [
    { value: '', label: '-' },
    ...(this.categories.hasValue() ? this.categories.value() : []).map(category => ({
      value: category.id,
      label: this.pathOf(category),
    })),
  ]);

  private readonly allAttributes = translatedResource<Attribute[]>(() => urlOf('attributes'), { parse: entriesOf });
  protected readonly attributes = computed(() => (this.allAttributes.hasValue() ? this.allAttributes.value() : []));

  constructor() {
    this.form.controls.options.valueChanges.pipe(takeUntilDestroyed()).subscribe(options => this.combine(options));
  }

  /** What tells a variant from the others, such as "Size: M and Color: Black". */
  protected nameOf(variant: VariantGroup): string {
    const selection = selectionOf(
      this.form.controls.options.value.map(option => this.inLanguage(option)),
      variant.controls.value_codes.value,
    );
    return selection.length ? this.formats.selection(selection) : this.translate.instant('admin.products.pieces');
  }

  /** The option as the reader reads it, in whatever language the form was loaded. */
  private inLanguage({ code, translations, values }: ProductOptionForm): ProductOption {
    return {
      code,
      name: this.formats.inLanguage(translations)?.name ?? '',
      values: values.map(value => ({
        code: value.code,
        label: this.formats.inLanguage(value.translations)?.label ?? '',
      })),
    };
  }

  private combine(options: readonly ProductOptionForm[]): void {
    this.form.setControl('variants', new FormArray(variantGroupsFor(options, this.form.controls.variants.controls)));
  }

  private fill({ translations, category, price: { amount }, images, options, variants }: ProductForm): void {
    this.form.patchValue({
      name: textsOf(translations, ({ name }) => name),
      categoryId: category?.id ?? '',
      price: amount.toFixed(2),
      description: textsOf(translations, ({ description }) => description),
      images,
      options,
    });
    const groups = variants.map(({ value_codes, stock }) => variantGroup(value_codes, String(stock)));
    this.form.setControl('variants', new FormArray(groups));
  }

  private request(): ProductRequest {
    const { name, description, categoryId, price: amount, images, options } = this.form.getRawValue();
    return {
      translations: translationsOf({ name, description }),
      price: { amount: decimalOf(amount), currency: this.currency() },
      category: categoryId ? { id: categoryId } : null,
      images,
      options: options.map(({ code, translations, values }) => ({
        code,
        translations,
        values: values.map(value => ({ code: value.code, translations: value.translations })),
      })),
      variants: variantsOf(this.form.controls.variants.controls),
    };
  }

  private pathOf({ name, parent }: Category): string {
    return parent ? this.translate.instant('admin.products.categoryPath', { parent: parent.name, name }) : name;
  }
}
