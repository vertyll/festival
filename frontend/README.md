# festival — front-end

Two Angular applications in one workspace, each served by nginx. Neither holds a token: sign-in and the session belong
to the back-end ([Authentication](../docs/authentication.md)).

## Layout

| Path                           | Holds                                                                                     |
|--------------------------------|-------------------------------------------------------------------------------------------|
| `projects/page`                | the festival page and shop; the cart lives in the browser (`cart/cart.ts`)                |
| `projects/admin`               | the admin panel                                                                           |
| `projects/shared`              | the session, the texts, the errors, forms and what else both applications use             |
| `projects/shared/src/keycloak` | Keycloak's pages: the shared language and theme, account actions; only `index.ts` is used |
| `nginx`                        | the server of both images: the application, its security headers, the way to the back-end |

An application imports the shared code as `@festival/shared/…`, and the shared code nothing of an application.

## Look

The components of both are those of Vertyll UI. The panel wears its default theme, light or dark. The page keeps a look
of its own, light only: `projects/page/src/styles.css` sets the theme's custom properties to its colors, its rounded
corners and its maize buttons, and `fonts.css` brings in its fonts, Roboto and Almendra.

## Text

Every label and every error is a key of the back-end's catalog ([Errors and
translations](../docs/architecture.md#errors-and-translations)), which ngx-translate loads and `IcuMessageCompiler`
formats: `'key' | translate: args` for a label, `ErrorMessages.show(error)` for a failed call, and `FormErrors` next to
a form's inputs. The language is kept in the `lang` cookie, which the back-end also passes to Keycloak.

Texts are fetched when the application starts and when the language changes. A key without a text in the language shown
is shown as the key, and `ReportingMissingTranslationHandler` logs it as a warning in the console, once; an
administrator fills it in ([Translation catalog](../backend/docs/mechanisms/translation-catalog.md)).

What the festival writes itself, such as the name of a product, comes from the back-end in the language of
`Accept-Language`, which `languageInterceptor` sets; a list or a page is read with `translatedResource`, which asks
again once the language changes, and a form gets every language and is not loaded again, so nothing typed is lost
([Languages of the content](../backend/docs/mechanisms/languages-of-content.md)).

The language is `pl` or `en`. Dates, times and numbers are written by the browser's `Intl`, which needs the country too,
so `LanguageChoice.locale` gives it `pl-PL` or `en-US`; the names of days and months and the first day of the week come
from there, not from the catalog.

The components of Vertyll UI have no words of their own. A text that is the same wherever a component stands, such as
the name of the button that closes a dialog, is given once for each kind of component, with the `provideUi…Texts`
functions in `projects/shared/src/ui-texts.ts`, from the catalog and as a signal, so it follows the language. A single
component may still be given its own through its input.

## Running it

Start the infrastructure and the back-end first ([Development Setup](../docs/development-setup.md)), then either or
both, each in a terminal of its own:

```bash
pnpm install
pnpm start:page
pnpm start:admin
```

| Application       | Address                 |
|-------------------|-------------------------|
| The festival page | `http://localhost:3000` |
| The admin panel   | `http://127.0.0.1:3001` |

`proxy.conf.json` passes `/api`, without the prefix, `/oauth2`, `/login/oauth2` and `/logout` on to
`http://localhost:8080`.

> [!IMPORTANT]
>
> The panel runs on `127.0.0.1`, not `localhost`. Cookies are scoped to the host, not the port, so this keeps the
> page's and the panel's sessions apart, and Keycloak's `festival-admin` client accepts only that address as a
> redirect.

## Checks

```bash
pnpm run format
pnpm run lint
pnpm run test
```

The page's tests take in those of the shared code.

## Production

Each image is built for one application, `APP=page` or `APP=admin`, with a build secret `npmrc` that lets pnpm read the
component library:

```bash
docker build --build-arg APP=page --secret id=npmrc,src=$HOME/.npmrc -t festival-page .
```

It listens on 8080 and does not start without these:

| Variable               | Holds                                                               |
|------------------------|---------------------------------------------------------------------|
| `BACKEND_INTERNAL_URL` | the address nginx reaches the back-end at                           |
| `MEDIA_ORIGIN`         | the origin the pictures are served from, the only other one allowed |

## Security headers

[`nginx/templates/includes/security-headers.conf.template`](nginx/templates/includes/security-headers.conf.template)
holds the headers of every page. The policy in `Content-Security-Policy` carries a nonce, new for every request, which
nginx also writes into `index.html` for Angular to put on the scripts and style elements it adds. With
`'strict-dynamic'` only those scripts and the chunks they load run, and no other inline script, style element or style
attribute applies.
