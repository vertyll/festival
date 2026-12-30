# Error responses

What the back-end answers when it refuses a request, and how the front-end turns that into text.

The back-end never sends a sentence a person reads. Every refusal is an RFC 9457 problem document
(`application/problem+json`, `common/ApiExceptionHandler`):

| Field    | Holds                                                                                                                              |
|----------|------------------------------------------------------------------------------------------------------------------------------------|
| `type`   | the address of what the kind of problem means, in [Problems](../problems.md); `about:blank`, or none, where the status says it all |
| `title`  | the name of that kind, or of the status                                                                                            |
| `status` | the HTTP status                                                                                                                    |
| `code`   | a key of the translation catalog; a refusal Spring raises itself gets `errors.status.{status}`                                     |
| `args`   | the ICU arguments for that key                                                                                                     |
| `errors` | in a validation error, one `{ code, args }` per invalid field                                                                      |

The catalog is the back-end's: it ships in `backend/src/main/resources/i18n` (`pl.json`, `en.json`, ICU
MessageFormat), an admin can override any message, and `GET /translations/{language}` serves it.

The front-end renders it. Both applications load the catalog for the reader's language and format messages with
ngx-translate. The shared code reads the problem out of a failed call: its `{ code, args }`, which
`ErrorMessages.show` tells the reader, and the per-field messages a form shows next to its inputs; a response without a
problem document becomes `errors.status.{status}`. The same catalog holds every label of both applications, so a new
error or a new label is a new key, never a sentence in the code: [Translation
catalog](../../backend/docs/mechanisms/translation-catalog.md).

## The id of a request

Every response, a refusal included, returns the id its request was followed by in `X-Flow-ID`, and every line logged for
the request has it, so whoever reports a fault can say which request it was. The id is the one the caller sent, if it is
1 to 128 letters, digits and `/`, `+`, `_`, `-` or `=`, and a new UUID otherwise. `FlowIdFilter` takes it before
every other filter, and `logging.pattern.correlation` prints it before the name of the logger.
