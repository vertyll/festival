import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AdminProduct, Attribute, Category, ProductOption } from '@festival/shared/api/types';
import {
  decimalOf,
  localizedGroup,
  NO_TEXT,
  optionalLocalizedGroup,
  orNone,
  picturesCheck,
  price,
  textControl,
} from '@festival/shared/forms/checks';
import { LIMITS } from '@festival/shared/forms/limits';
import { Formats } from '@festival/shared/i18n/formats';
import { selectionOf } from '@festival/shared/shop/selection';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiField, UiInput } from '@vertyll/ui/field';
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
    options: new FormControl<ProductOption[]>([], { nonNullable: true, validators: optionsCheck }),
    variants: new FormArray<VariantGroup>(variantGroupsFor([], [])),
  });
  protected readonly editor = new ResourceEditor<AdminProduct>({
    kind: 'products',
    id: this.id,
    form: this.form,
    nameOf: ({ name }) => this.formats.localized(name),
    fill: product => this.fill(product),
    request: () => this.request(),
    clear: () => this.form.setControl('variants', new FormArray(variantGroupsFor([], []))),
  });

  private readonly categories = httpResource<Category[]>(() => urlOf('categories'));
  protected readonly categoryOptions = computed(() => [
    { value: '', label: this.translate.instant('admin.products.noCategory') as string },
    ...(this.categories.hasValue() ? this.categories.value() : []).map(category => ({
      value: category.id,
      label: this.pathOf(category),
    })),
  ]);

  private readonly allAttributes = httpResource<Attribute[]>(() => urlOf('attributes'));
  protected readonly attributes = computed(() => (this.allAttributes.hasValue() ? this.allAttributes.value() : []));

  constructor() {
    this.form.controls.options.valueChanges.pipe(takeUntilDestroyed()).subscribe(options => this.combine(options));
  }

  /** What tells a variant from the others, such as "Size: M and Color: Black". */
  protected nameOf(variant: VariantGroup): string {
    const selection = selectionOf(this.form.controls.options.value, variant.controls.valueCodes.value);
    return selection.length ? this.formats.selection(selection) : this.translate.instant('admin.products.pieces');
  }

  private combine(options: readonly ProductOption[]): void {
    this.form.setControl('variants', new FormArray(variantGroupsFor(options, this.form.controls.variants.controls)));
  }

  private fill({ name, category, price: amount, description, images, options, variants }: AdminProduct): void {
    this.form.patchValue({
      name,
      categoryId: category?.id ?? '',
      price: amount.toFixed(2),
      description: description ?? NO_TEXT,
      images,
      options,
    });
    const groups = variants.map(({ valueCodes, stock }) => variantGroup(valueCodes, String(stock)));
    this.form.setControl('variants', new FormArray(groups));
  }

  private request(): object {
    const { categoryId, price: amount, description, ...rest } = this.form.getRawValue();
    return {
      ...rest,
      category: categoryId ? { id: categoryId } : null,
      price: decimalOf(amount),
      description: orNone(description),
      variants: variantsOf(this.form.controls.variants.controls),
    };
  }

  private pathOf({ name, parent }: Category): string {
    const own = this.formats.localized(name);
    return parent
      ? this.translate.instant('admin.products.categoryPath', {
          parent: this.formats.localized(parent.name),
          name: own,
        })
      : own;
  }
}
