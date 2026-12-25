# Authentication

The application never handles a credential. Keycloak (realm `festival`) owns every page that touches one: sign-up,
sign-in, email verification, password reset, two-factor authentication and acceptance of the terms of use. The
back-end is a BFF: it signs the user in, keeps the tokens in its session and gives the browser only a session cookie.

## Two clients

The festival page and the admin panel sign in with separate Keycloak clients, each with its own secret and redirect
address:

| Client           | Application | Lands on, after sign-in | Who may sign in                        |
|------------------|-------------|-------------------------|----------------------------------------|
| `festival-page`  | the page    | `/account`              | any account with a verified email      |
| `festival-admin` | the panel   | `/`                     | an account with the `ADMIN` realm role |

`FestivalOidcUserService` refuses an account without a verified email, and refuses the admin client to anyone without
`ADMIN`. A refused or failed sign-in lands on the application's failure path (`/?login=failed`).

## Signing in

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as nginx (page or panel)
    participant A as Back-end
    participant K as Keycloak
    participant R as Redis

    B->>N: GET /oauth2/authorization/page (or /admin)
    N->>A: forwarded
    A-->>B: 302 to Keycloak, with state and the PKCE challenge
    B->>K: sign in on Keycloak's page
    K-->>B: 302 to /login/oauth2/code/page on the application's address
    B->>N: GET /login/oauth2/code/page?code&state
    N->>A: forwarded
    A->>K: code + that client's secret + PKCE verifier
    K-->>A: access, refresh and ID token
    A->>R: store the tokens in the session
    A-->>B: 302 to /account (the panel: /), session and CSRF cookies
    B->>N: /api/... + cookies
    N->>A: forwarded
    Note over A: the request is authorized by the session's access token
```

1. The application sends the browser to `/oauth2/authorization/page` or `/oauth2/authorization/admin`, which nginx
   forwards to the back-end. `LocalizedAuthorizationRequestResolver` builds the authorization request with PKCE and
   passes the language from the `lang` cookie.
2. Keycloak returns to `/login/oauth2/code/{client}` on the application's own address. Spring Security exchanges the
   code with that client's secret and keeps the tokens in the HTTP session.
3. `LoginRedirectHandler` sends the browser to the page the sign-in was started from, named by the front-end in
   `return_to` and kept as Spring Security's saved request by `ReturnPage` (a path on this site only), or to the
   client's landing path. A page that needs a session, and an API call whose session has ended, send the reader to sign
   in with the page they are on; a failed sign-in stays on the page and says so.

The browser holds only the session cookie and the CSRF cookie, both `Secure`, `SameSite=Lax`, `Path=/` and without
`Domain` wherever `server.servlet.session.cookie.secure` is on, as in production and in the tests. They are then
`__Host-FESTIVAL_SESSION` (`HttpOnly`) and `__Host-XSRF-TOKEN`, names the browser accepts only from this host over
HTTPS; the `local` profile, served over plain HTTP, turns that setting off and names them `FESTIVAL_SESSION` and
`XSRF-TOKEN`, as the prefix requires `Secure`. The session itself is kept in Redis as JSON written by Spring Security's
Jackson modules (`SessionStoreConfig`), never as Java serialization. `GET /api/me` tells the application who is signed
in and whether they are an administrator.

## Account actions

The account page changes the password and turns the second factor on and off on Keycloak's own pages, so no password and
no TOTP secret passes through the application. `GET /api/account/second-factor` reads the caller's OTP credential from
Keycloak's account API (`/realms/festival/account/credentials`) with the caller's own access token, which carries the
`account` audience and the `manage-account` role every account gets, so the application needs no right to read anyone
else's credentials. The page then sends the signed-in browser to `/oauth2/authorization/page?kc_action=…`, and
`LocalizedAuthorizationRequestResolver` passes `kc_action` on to Keycloak when `KeycloakAccounts` finds it is
`UPDATE_PASSWORD`, `CONFIGURE_TOTP` or `delete_credential:<id>` with a UUID, and drops any other value. Keycloak shows
only that page, asks to confirm a removal and removes a credential only when it is the person's own, then returns
through the usual sign-in to the client's landing path.

## Every API request is authorized by a token

For a request to `/api/*` with a session, `SessionAccessTokenFilter` takes the access token from the session,
refreshing it when it is about to expire, and authorizes the request with that token rather than with the session. The
token is verified like any resource server's: the signature against Keycloak's published keys, the issuer, the expiry
the audience (`festival-api`), and Keycloak's own `typ` claim, which is `Bearer` on an access token and `ID` on an ID
token signed with the same keys. `ADMIN` in the token's realm roles becomes `ROLE_ADMIN`, so revoking it in Keycloak
cuts admin access within minutes.

A client without a browser calls the same API with `Authorization: Bearer` and its own Keycloak token; the same checks
apply.

Every call the back-end makes to Keycloak, the code exchange, the refresh, the key set and the account API, goes through
`KeycloakHttp`, which bounds connecting and waiting for a reply by ten seconds.

## Sessions and refreshing

The session lives in Redis for ten hours, and its access token is refreshed once per refresh token, across instances:
[Token refresh](../backend/docs/mechanisms/token-refresh.md).

## Signing out

The application posts to `/logout`. The back-end ends its session and answers with Keycloak's end-session address for
the client the user signed in with, carrying the ID token; the browser follows it, Keycloak ends its session and returns
to the application's home page.

## CSRF

Every unsafe request repeats the CSRF cookie in a header: [CSRF](mechanisms/csrf.md).

## The sign-in pages

Keycloak draws the sign-in, sign-up, password reset and second-factor pages, and the mails it sends, with the theme in
[`keycloak/themes`](../keycloak/themes), so they look like the application the reader signs in to:

| Part                      | Holds                                                                                              |
|---------------------------|----------------------------------------------------------------------------------------------------|
| `login/theme.properties`  | extends `keycloak.v2`, whose templates draw every page, and names the legal pages                  |
| `login/template.ftl`      | the page frame: a top bar with the name and the menus, a footer with the legal pages               |
| `login/resources`         | `css/app.css`, the look on PatternFly; `js/language.js` and `js/theme.js`, the choices handed back |
| `login/messages`          | the texts of the bar and the footer, in Polish and English                                         |
| `email/html/template.ftl` | the frame of every mail; its texts stay Keycloak's own                                             |

There are two themes, one per client. `festival-page`, the realm's `loginTheme` and `emailTheme`, draws the site's look,
with its header and its footer, and `festival-admin`, set on the `festival-admin` client as its `login_theme` attribute,
the panel's. The site's pages are light only, as the site is: `darkMode=false` in `theme.properties` turns off
Keycloak's dark mode, and the theme menu with it. The panel's are light or dark, and the theme chosen there or in the
panel is kept in the cookie `ui_theme_festival`, which both read and write as they do the language's. Mails always come
in the site's look.

The language goes both ways. The sign-in page opens in the application's language, sent as `ui_locales`; Keycloak shows
a signed-in person their account's language instead, so the application stores a signed-in person's choice there at
once, through `PUT /api/account/language`, and again before an account action. The language the reader last chose, in
the application or in Keycloak's own menu, is kept in the cookie `ui_locale_festival`, which both write, under the
domain Keycloak shares with the application, the parent of Keycloak's host (on localhost, every port), and for a year:
the front-end, which also keeps the `lang` cookie the back-end reads in step with it, reads it whenever a page
loads and writes it when the reader picks a language, and `language.js` writes it on a choice in Keycloak's menu. Being
a shared record rather than a message, it keeps the two in step however the reader moves between them.

`template.ftl` is a copy of `keycloak.v2`'s own, changed only where it says `Changed from keycloak.v2`. Keycloak builds
its pages from that template, so after an upgrade of Keycloak the copy is compared with the new release's and brought up
to date. The Keycloak theme workflow does the comparison: `keycloak/check-template.sh` fails when the template in the
Keycloak image of `docker-compose.local.yml` is not the one the copy was made from, recorded as `parentTemplateSha256`
in `theme.properties`, which changes with the copy. The colors are those of `frontend/projects/page/src/styles.css` and,
for the panel, of Vertyll UI's default theme. A mail's colors are written as hex, since mail clients read neither
`oklch()` nor `light-dark()`. The links of the bar and the footer lead to the client's base URL, `baseUrl` in the realm.

The realm names the theme in `loginTheme` and `emailTheme`. Locally, compose mounts the folder into Keycloak. A Keycloak
that serves several applications, each in its own realm, takes it as a JAR in `/opt/keycloak/providers`:
`keycloak/build-theme.sh` writes `keycloak/target/festival-keycloak-themes.jar`, and `keycloak/Dockerfile` builds an
image holding it in `/themes`, which the Keycloak theme workflow publishes on a `keycloak-theme-v*` tag.

## Code

All in `backend/src/main/java/com/vertyll/festival/security` unless noted:

| Class                                                 | Role                                                        |
|-------------------------------------------------------|-------------------------------------------------------------|
| `SecurityConfig`                                      | the filter chain, both client registrations, CSRF           |
| `FestivalOidcUserService`                             | verified email, the admin client's role check               |
| `LocalizedAuthorizationRequestResolver`               | PKCE and the language                                       |
| `LoginRedirectHandler`                                | landing and failure paths per client                        |
| `SessionAccessTokenFilter`, `SessionAccessTokens`     | a session's request authorized by its token                 |
| `SingleFlightRefreshTokenProvider`, `SharedRefreshes` | one refresh per refresh token                               |
| `LogoutUrlResponder`                                  | Keycloak's end-session address                              |
| `KeycloakLanguageFilter`                              | the language stored on the account before an account action |
| `frontend/projects/shared/src/session/session.ts`     | signing in and out from the applications                    |
| `../keycloak/KeycloakAccounts`                        | the way into Keycloak's account: actions, language          |
| `frontend/projects/shared/src/keycloak`               | the shared language and theme, account actions              |
