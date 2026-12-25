/** What the back end takes at most. */
export const LIMITS = {
  name: 50,
  description: 10_000,
  email: 254,
  url: 2048,
  attributeValue: 25,
  streetAddress: 100,
  postalCode: 20,
  images: 20,
  attributeValues: 50,
  productOptions: 5,
  optionValues: 20,
  cartLines: 50,
  quantity: 99,
  stock: 1_000_000,
  price: 99_999_999.99,
  shippingPrice: 999_999.99,
} as const;
