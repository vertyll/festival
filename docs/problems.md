# Problems

The kinds of problem the API answers with. The `type` of a problem document (RFC 9457) is the address of its section
here, its `title` is the heading, and its `code` is the key of the text a client shows: [Error
responses](mechanisms/error-responses.md).

A refusal that says no more than its status, such as a path that leads nowhere or a missing permission, has no
section: its type is `about:blank`, and the status says it all.

An address here is part of the API: a heading is never changed once released.

## Artist not found

**Status 404**, code `errors.artist.notFound`. There is no such artist, or there is none any more. Read the list of
artists again and use an identifier from there.

## Artist stage not found

**Status 400**, code `errors.artist.stageNotFound`. The stage chosen for the artist does not exist. Choose a stage
from the list of stages, or none.

## Attribute not found

**Status 404**, code `errors.attribute.notFound`. There is no such attribute, or there is none any more. Read the list
of attributes again and use an identifier from there.

## Cart product unavailable

**Status 400**, code `errors.cart.productUnavailable`. A product in the cart is no longer sold. Remove it from the
cart and place the order again.

## Cart quantity too large

**Status 400**, code `errors.cart.quantityTooLarge`. The cart has more pieces of one product than `max` in the
arguments. Lower the quantity.

## Category cycle

**Status 400**, code `errors.category.cycle`. The parent chosen for the category is the category itself or one below
it. Choose a parent from another branch, or none.

## Category not found

**Status 404**, code `errors.category.notFound`. There is no such category, or there is none any more. Read the list
of categories again and use an identifier from there.

## Category parent not found

**Status 400**, code `errors.category.parentNotFound`. The parent chosen for the category does not exist. Choose a
parent from the list of categories, or none.

## Checkout disabled

**Status 503**, code `errors.checkout.disabled`. The shop takes no orders in this deployment. Nothing to correct in
the request: orders are turned on by whoever runs the shop.

## Duplicate entry

**Status 409**, code `errors.duplicateEntry`. An entry with the same unique value exists already. Change that value,
or use the entry there is.

## Invalid form

**Status 400**, code `errors.invalidForm`. Fields of the request are not valid; `errors` names each with the key of
its text. Correct those fields and send the request again.

## Invalid value

**Status 400**, code `validation.invalidValue`. A value of the request, such as the order of a list or a language, is
not one of those allowed. Use a value the description of the API lists.

## Language not found

**Status 404**, code `errors.language.notFound`. The content is not written in this language. Use a language of the
content, `pl` or `en`.

## Media file too large

**Status 400**, code `errors.media.fileTooLarge`. A file is empty or larger than `maxMegabytes` in the arguments. Send
a smaller file.

## Media no files

**Status 400**, code `errors.media.noFiles`. The request has no file. Send at least one.

## Media too many files

**Status 400**, code `errors.media.tooManyFiles`. The request has more files than `max` in the arguments. Send them in
more requests.

## Media unsupported type

**Status 400**, code `errors.media.unsupportedType`. A file is not a JPEG, PNG, GIF or WebP picture, whatever its name
says. Convert it to one of those formats.

## News not found

**Status 404**, code `errors.news.notFound`. There is no such news, or there is none any more. Read the list of news
again and use an identifier from there.

## Option value duplicated

**Status 400**, code `errors.optionValueDuplicated`. A value of an option or of an attribute repeats. Keep each value
once.

## Order idempotency key reused

**Status 400**, code `errors.order.idempotencyKeyReused`. An order with the same `Idempotency-Key` was placed with
other contents. Send a new key with a new order, and the same key only with the same one.

## Product category not found

**Status 400**, code `errors.product.categoryNotFound`. The category chosen for the product does not exist. Choose a
category from the list of categories, or none.

## Product insufficient stock

**Status 409**, code `errors.product.insufficientStock`. There are fewer pieces of the product, `product` in the
arguments, than the order asks for. Lower the quantity, or remove the product.

## Product not found

**Status 404**, code `errors.product.notFound`. There is no such product, or there is none any more. Read the list of
products again and use an identifier from there.

## Product option duplicated

**Status 400**, code `errors.product.optionDuplicated`. The product has the same option more than once. Keep each
option once.

## Product option value invalid

**Status 400**, code `errors.product.optionValueInvalid`. A value chosen for an option of the product is not one it is
sold in; `option` and `product` in the arguments name them. Choose a value the product lists.

## Product options incomplete

**Status 400**, code `errors.product.optionsIncomplete`. The order leaves an option of the product, `product` in the
arguments, without a value. Choose a value for every option.

## Product too many variants

**Status 400**, code `errors.product.tooManyVariants`. The options of the product make more variants than `max` in the
arguments. Remove an option or some of its values.

## Product variant duplicated

**Status 400**, code `errors.product.variantDuplicated`. Two variants of the product have the same values. Keep one of
them.

## Product variants mismatch

**Status 400**, code `errors.product.variantsMismatch`. The variants are not exactly the combinations of the values of
the options. Send one variant for each combination.

## Sponsor not found

**Status 404**, code `errors.sponsor.notFound`. There is no such sponsor, or there is none any more. Read the list of
sponsors again and use an identifier from there.

## Stage not found

**Status 404**, code `errors.stage.notFound`. There is no such stage, or there is none any more. Read the list of
stages again and use an identifier from there.

## Translation empty message

**Status 400**, code `errors.translation.emptyMessage`. The text for a language, `language` in the arguments, is
empty. Send a text, or remove the change to return to the default one.

## Translation import invalid file

**Status 400**, code `errors.translation.import.invalidFile`. The file cannot be read as an XLSX workbook. Export the
texts, change them in that file and send it.

## Translation import invalid header

**Status 400**, code `errors.translation.import.invalidHeader`. The first row of the sheet does not name the columns
in `expected` of the arguments. Keep the first row of the export as it is.

## Translation import rejected

**Status 400**, code `errors.translation.import.rejected`. The spreadsheet has errors, listed row by row, and nothing
was imported. Correct the rows and send the file again.

## Translation locked

**Status 409**, code `errors.translation.locked`. The text is one that cannot be changed. Leave it as it is.

## Translation not found

**Status 404**, code `errors.translation.notFound`. There is no such text in the catalog, or there is none any more.
Read the catalog again and use an identifier from there.

## Translation plural forms

**Status 400**, code `errors.translation.pluralForms`. A plural in the text lacks a form its language needs; `forms`
in the arguments names them all. Add the missing forms.

## Translation unknown placeholders

**Status 400**, code `errors.translation.unknownPlaceholders`. The text uses arguments its message is not given;
`placeholders` in the arguments names them. Use only the arguments of the default text.
