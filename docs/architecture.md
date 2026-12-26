# Architecture

## Three applications, one back-end

```mermaid
flowchart LR
    browser([Browser])
    page["projects/page<br/>Angular, nginx"]
    admin["projects/admin<br/>Angular, nginx"]
    back["backend<br/>Spring Boot"]
    kc[Keycloak]
    redis[("Redis<br/>sessions")]
    mongo[(MongoDB)]
    s3[("Object storage<br/>images")]

    browser -- "session cookie" --> page
    browser -- "session cookie" --> admin
    page -- "/api, /oauth2, /logout forwarded" --> back
    admin -- "/api, /oauth2, /logout forwarded" --> back
    back -- "sign-in, refresh, token keys" --> kc
    back --> redis
    back --> mongo
    back -- "uploads" --> s3
    browser -- "images, directly" --> s3
```

| Application                                                    | What it is                                                      |
|----------------------------------------------------------------|-----------------------------------------------------------------|
| `frontend/projects/page` ([front-end](../frontend/README.md))  | the festival page and shop (Angular)                            |
| `frontend/projects/admin` ([front-end](../frontend/README.md)) | the admin panel (Angular)                                       |
| `backend` ([back-end](../backend/README.md))                   | a Spring Boot API over MongoDB, Redis and S3-compatible storage |

The browser talks only to the nginx that serves its application. Each forwards `/api/*`, `/oauth2/*`,
`/login/oauth2/*` and `/logout` to the back-end (`frontend/nginx`); `/api` ends at nginx, so `/api/products` reaches
the back-end as `/products`. So the back-end's cookies are set on
the application's own address and every API call is same-origin.

## Errors and translations

The back-end answers every refusal with a message key, and the front-end renders it from the back-end's catalog: [Error
responses](mechanisms/error-responses.md).
