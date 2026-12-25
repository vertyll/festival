# Languages of the content

How the texts the festival writes itself, such as the name of a product, are stored and sent in Polish and English. The
labels and errors of the applications are the [translation catalog](translation-catalog.md)'s.

Whoever reads gets one language, and whoever edits gets them all:

| Request                                              | Answer                                                          |
|------------------------------------------------------|-----------------------------------------------------------------|
| a list, or a page of the festival                    | each text in the reader's language, and `language`, which it is |
| `GET /api/admin/{kind}/{id}`, and a create or update | the same, and `translations`, with the texts in every language  |
| the body of a create or update                       | `translations` only, one for each language                      |

```json
{
  "id": "6650f1c2a4b1c2d3e4f5a6b7",
  "name": "Main stage",
  "language": "en",
  "translations": [
    { "language": "pl", "name": "Scena główna" },
    { "language": "en", "name": "Main stage" }
  ]
}
```

- **A list is an object** with its entries in `items` (`common/ListResponse`), so that a page or a total can be added
  without breaking a client.
- **The reader's language** is the one of `Accept-Language` the application speaks, and Polish without the header
  (`config/LanguageConfig`). The front-end sends the language chosen in it, and asks again once another is chosen.
- **A translation is needed for every language** (`common/EveryLanguage`), so a reader always gets a text. A description
  that may be left out is left out in every language.
- **Another object is an object:** a category names its `parent` as `{ "id", "name", "language" }`, and a request as
  `{ "id" }`.
- **An error names the field in its translation,** such as `translations[1].name`, and the front-end shows it under the
  input for that language.
- **The names in an order** are stored in every language when it is placed, so it reads as it was bought, in the
  language of whoever reads it.

In MongoDB a text is a `LocalizedText`, both languages side by side. It never reaches HTTP: the `*Response` and
`*FormResponse` records take from it what the answer needs.
