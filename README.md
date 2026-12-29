<p align="center">
    <img alt="" src="https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/Keycloak-00b8e3?style=for-the-badge&logo=keycloak&logoColor=4D4D4D">
    <img alt="" src="https://img.shields.io/badge/nginx-009639?style=for-the-badge&logo=nginx&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/Apache_Maven-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white">
</p>

# Festival

## Project Assumptions

Music festival website with a shop, and an admin panel to run both.

## Link: <https://festival-page.vertyll.dev>

## Technology Stack

### Back-end

- Spring Boot.
- Java.
- Maven.
- MongoDB.
- Redis (Spring Session).
- Garage (S3-compatible storage for images).
- JUnit.
- Mockito.
- Testcontainers.
- Lombok.
- Spring Security.
- Spring Data MongoDB.
- Spring Web.
- OpenAPI (Swagger).
- Spring Mail.

### Front-end

- Angular.
- TypeScript.
- Vertyll UI for the components and the themes.
- ngx-translate with ICU messages.
- nginx.
- One Angular workspace: the festival page (`projects/page`), the admin panel (`projects/admin`) and shared code
  (`projects/shared`).

### Authentication

- **Identity provider**: Keycloak (realm `festival`); the application never sees a password.
- **Pattern**: BFF with Spring Security's OAuth2 client; the browser holds only a session cookie.
- **Session store**: Redis (Spring Session).
- **JWT**: verified on every request; a client without a browser calls the API with a Bearer token.
- **Details**: [Authentication](docs/authentication.md).

### Core back-end

- Maven build system.
- The application has an exception handling mechanism (RFC 9457 problem details).
- The application has a logging mechanism.
- The application has separate environments for local and prod.
- The application has a dedicated configuration file.
- The application has RBAC (Role Based Access Control).
- The application has translations stored in MongoDB (ICU MessageFormat), editable in the admin panel.
- The application has image uploads to S3-compatible storage.
- And many other features that can be found in the application code.

### Core front-end

- One workspace with shared types, HTTP client with CSRF, session handling and validation.
- The application has separate environments for local and prod.
- Polish and English, with translations served by the back-end.
- And many other features that can be found in the application code.

### Other

- Docker for development environment.
- PMD for static code analysis.
- Spectral for linting the OpenAPI description.
- SpotBugs for static code analysis.
- JSpecify for null-safety annotations.
- NullAway for null-safety checks.
- Error Prone for static code analysis.
- Spotless for code formatting.
- ESLint and Prettier for the front-end.

## Documentation

- [Contents](CONTENTS.md) – every document in the repository, the module it belongs to, and what it covers.
- [Glossary](GLOSSARY.md) – every term the docs use, and where it is explained.
- [Standards](STANDARDS.md) – the RFCs and specifications the code implements or depends on.

## Preview Screenshots

### Festival page

#### Web view

<img src="docs/screenshots/page/web/home.png" alt="The home page" width="800">

<img src="docs/screenshots/page/web/line-up.png" alt="The line-up" width="800">

<img src="docs/screenshots/page/web/shop.png" alt="The shop" width="800">

<img src="docs/screenshots/page/web/product.png" alt="A product" width="800">

<img src="docs/screenshots/page/web/cart.png" alt="The cart, with the shipping form" width="800">

<img src="docs/screenshots/page/web/account.png" alt="The account, with the orders" width="800">

#### Mobile view

| Home                                                                                | Line-up                                                                                   | Product                                                                                   | Cart                                                                                |
|-------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------|
| <img src="docs/screenshots/page/mobile/home.png" alt="Home on a phone" width="170"> | <img src="docs/screenshots/page/mobile/line-up.png" alt="Line-up on a phone" width="170"> | <img src="docs/screenshots/page/mobile/product.png" alt="Product on a phone" width="170"> | <img src="docs/screenshots/page/mobile/cart.png" alt="Cart on a phone" width="170"> |

### Admin panel

#### Web view

<img src="docs/screenshots/admin/web/dashboard.png" alt="The statistics of orders and revenue" width="800">

<img src="docs/screenshots/admin/web/artists.png" alt="The list of artists" width="800">

<img src="docs/screenshots/admin/web/orders.png" alt="The orders" width="800">

<img src="docs/screenshots/admin/web/product.png" alt="The form of a product" width="800">

<img src="docs/screenshots/admin/web/translations.png" alt="The translations" width="800">

#### Mobile view

| Dashboard                                                                                      | Artists                                                                                    | Orders                                                                                   | Product                                                                                    |
|------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|
| <img src="docs/screenshots/admin/mobile/dashboard.png" alt="Dashboard on a phone" width="170"> | <img src="docs/screenshots/admin/mobile/artists.png" alt="Artists on a phone" width="170"> | <img src="docs/screenshots/admin/mobile/orders.png" alt="Orders on a phone" width="170"> | <img src="docs/screenshots/admin/mobile/product.png" alt="Product on a phone" width="170"> |
