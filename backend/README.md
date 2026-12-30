# festival — back-end

A Spring Boot API over MongoDB, Redis and S3-compatible storage, serving the festival page and the admin panel. It
signs users in and keeps their tokens ([Authentication](../docs/authentication.md)) and answers errors as translation
keys ([Errors and translations](../docs/architecture.md#errors-and-translations)).

## Layout

The code is split by feature, and each feature keeps its controllers, service, repository and documents together.
A document and the records stored inside it never reach HTTP: the API reads its own `*Request` records, where the
validation lives, and answers with its own `*Response` records, and `*FormResponse` ones for a form, which has every
language ([Languages of the content](docs/mechanisms/languages-of-content.md)). Each is made from the document in one
place, its own `of` or a MapStruct mapper; `ArchitectureTest` keeps the documents in.

| Package    | Holds                                                                                                            |
|------------|------------------------------------------------------------------------------------------------------------------|
| `catalog`  | products, categories and attributes                                                                              |
| `shop`     | orders, addresses and wishlists                                                                                  |
| `lineup`   | artists and stages                                                                                               |
| `content`  | news and sponsors                                                                                                |
| `media`    | image uploads to the object storage                                                                              |
| `settings` | shop settings an admin can change: shipping price, stock visibility                                              |
| `i18n`     | the message catalog, its defaults, admin overrides and spreadsheet import                                        |
| `security` | sign-in, sessions and tokens                                                                                     |
| `keycloak` | Keycloak's pages and the account there: password, second factor, language                                        |
| `common`   | errors, texts in each language, validation and shared types                                                      |
| `config`   | MongoDB, its collections and indexes, JSON, the reader's language, the clock and the settings of the mail server |

## Access

`security/SecurityConfig` decides by path: the public reads, listed in `EndpointPermissions`, are open to anyone,
`/admin/**` needs `ADMIN`, and the account and ordering paths a signed-in user. Everything else is refused
(`denyAll()`), so a new endpoint is closed until it is listed there.

## The shape of the API

- The paths stand at the root, without a version or an `/api` prefix; each front-end's nginx adds and removes
  the prefix.
- Fields and parameters are in `snake_case`, which Jackson makes of the names in the code
  (`spring.jackson.property-naming-strategy`), and the constants of an enumeration in `UPPER_SNAKE_CASE`.
- A field the API does not know is refused with `400` rather than passed over
  (`spring.jackson.deserialization.fail-on-unknown-properties`), so a misspelled name is found at once.
- An identifier is a string in JSON; a path whose identifier is none answers `404`.
- What `POST` creates is named in `Location` by its whole address, which begins with the public one
  of the configuration: neither the prefix the proxy removed nor the `Host` header decides it.
- A list that can grow comes by pages of `?limit=` entries, up to 100, with the whole addresses of the pages one can go
  to: `self`, `first`, `prev`, `next` and `last`. `prev` is left out on the first page and `next` on the last. The
  addresses begin with that of the panel for the lists under `/admin`, and with that of the page for the others. `?q=`
  searches a list, and the products take `?sort=-created_at` or `?sort=price`, `-` for descending.
- `Prefer: return=total-count` (RFC 7240) asks how many entries the list has, and the page then has it in `total` and
  says `Preference-Applied: return=total-count`. Counting reads the whole list, so it is done only for who shows the
  number.
- An amount of money is `{ "amount": 49.99, "currency": "PLN" }`. A delivery address has `first_name`, `last_name`,
  `email`, `street`, `zip`, `city` and `country_code`, a two-letter code of ISO 3166-1.
- A page starts from a cursor, the `?cursor=` in those addresses, rather than from a number of entries to skip, so
  nothing repeats and nothing is left out while others change the list. `common/paging/CursorPage` reads the page, and
  `CursorSeal` encrypts the cursor with `CURSOR_KEY` and binds it to the path, the filters and the order: with others it
  answers `400`.

## Accounts

There is no local copy of a person. Orders, addresses and wishlists are keyed by the Keycloak identifier, and the name
and email come from the token, so a change made in Keycloak is visible at once.

## Mechanisms

- [Languages of the content](docs/mechanisms/languages-of-content.md) – How the texts the festival writes itself are
  stored and sent in Polish and English.
- [Media storage](docs/mechanisms/media-storage.md) – Where uploaded files are written, and how they reach the browser.
- [MongoDB indexes](docs/mechanisms/mongodb-indexes.md) – How every declared index is created under its name, and an
  index an earlier release named is replaced.
- [Order placement](docs/mechanisms/order-placement.md) – What happens between a cart in the browser and a stored order.
- [Token refresh](docs/mechanisms/token-refresh.md) – How the session keeps a valid access token without signing the
  user out when requests race.
- [Translation catalog](docs/mechanisms/translation-catalog.md) – Where the text behind every message key comes from,
  and how an administrator's edits survive a deployment.

## Running it

Start the infrastructure first ([Development Setup](../docs/development-setup.md)), then:

```bash
./mvnw spring-boot:run
```

The `local` profile is the default and points at the local containers; it listens on `http://localhost:8080`.

What the application waits for is bounded in `application.properties`: MongoDB acknowledges a write once a majority of
the replica set holds it, and connecting, choosing a server and reading a reply have timeouts (`application.mongodb`);
Redis commands and connections have `spring.data.redis.timeout` and `connect-timeout`; Keycloak has the timeouts
of `spring.http.clients`.

## The description of the API

The API is described by OpenAPI from the code: the Swagger UI at `http://localhost:8080/swagger-ui.html` (local profile
only) lists every endpoint. `EndpointPermissions` says who may call an endpoint, both to `SecurityConfig` and to the
description, to which `OperationDescriptions` adds it with the problem document an endpoint refuses with. A list of
values that may grow is given as `examples` after the words "Extensible enum.", which `OpenEnumerations` does.

`ApiDescriptionIT` writes the description to `target/openapi/openapi.json`, and CI lints it with Spectral by the rules
in `config/spectral/ruleset.yaml`, most of which follow the Zalando guidelines. By hand, after the tests:

```bash
npx --yes @stoplight/spectral-cli@6.17.1 lint target/openapi/openapi.json --ruleset config/spectral/ruleset.yaml --fail-severity warn
```

## Checks

```bash
./mvnw spotless:apply   # format
./mvnw verify           # Spotless, PMD, SpotBugs and the tests
```

The tests start MongoDB and Redis with Testcontainers, so Docker or Podman must be running. Their images are named in
`TestcontainersConfiguration`, at the tags `docker-compose.local.yml` and the cluster run; a version change updates all
three.

## Production

The `prod` profile takes its settings from the environment:

| Variable                                                                         | Purpose                                                                         |
|----------------------------------------------------------------------------------|---------------------------------------------------------------------------------|
| `MONGODB_URI`                                                                    | MongoDB                                                                         |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`                                     | Redis                                                                           |
| `KEYCLOAK_REALM_URL`                                                             | the realm                                                                       |
| `KEYCLOAK_PAGE_CLIENT_SECRET`, `KEYCLOAK_ADMIN_CLIENT_SECRET`                    | the secrets of `festival-page` and `festival-admin`                             |
| `FESTIVAL_PAGE_URL`, `FESTIVAL_ADMIN_URL`                                        | the public addresses of the two front-end applications                          |
| `CURSOR_KEY`                                                                     | the AES key that seals cursors: `openssl rand -base64 32`                       |
| `FESTIVAL_CHECKOUT_ENABLED`                                                      | whether orders can be placed                                                    |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_ACCESS_KEY` | the object storage for images                                                   |
| `S3_PUBLIC_BASE_URL`                                                             | where the stored images are served from                                         |
| `INTERNAL_CA_CERT`                                                               | the CA that signs the TLS certificates of MongoDB, Redis and the object storage |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`          | SMTP                                                                            |
