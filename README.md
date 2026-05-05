# Accounting SaaS

Multi-Tenant Accounting SaaS built with **Ionic Angular** and **Capacitor**. Runs as a progressive web app and compiles to native iOS/Android via Capacitor.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Angular 20 (standalone components) |
| UI | Ionic 8 |
| Mobile runtime | Capacitor 8 |
| Language | TypeScript 5.9 |
| Reactive layer | RxJS 7.8 |
| State management | NgRx Signals (planned) |
| Local storage | Capacitor Preferences |
| Styling | SCSS + Ionic variables |
| Linting | ESLint 9 |
| Testing | Jasmine + Karma |

---

## Prerequisites

| Tool | Version |
|---|---|
| Node.js | 20+ |
| npm | 10+ |
| Ionic CLI | `npm i -g @ionic/cli` |
| Angular CLI | `npm i -g @angular/cli` |
| Android Studio | Latest (for Android builds) |
| Xcode | 15+ (for iOS builds, macOS only) |

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file and fill in values
cp .env.example .env

# 3. Start the dev server
ionic serve

# 4. (Optional) Build and sync to native platforms
ionic build
npx cap sync

# 5. Open native IDE
npx cap open android   # Android Studio
npx cap open ios       # Xcode (macOS only)
```

---

## Scripts

| Command | Description |
|---|---|
| `ionic serve` | Start browser dev server with live reload |
| `ionic build` | Production build to `www/` |
| `npx cap sync` | Copy web assets and update native projects |
| `npx cap open android` | Open Android Studio |
| `npx cap open ios` | Open Xcode |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests via Karma |

---

## Folder Structure

```
src/
  app/
    core/                   # Singleton services, guards, interceptors
      auth/                 # AuthService, token storage
      tenant/               # TenantService, tenant context
      guards/               # AuthGuard, RoleGuard
      interceptors/         # JWT interceptor, tenant-header interceptor
    shared/                 # Reusable across features
      components/           # IonSkeletonCard, CurrencyInput, etc.
      pipes/                # CurrencyFormat, DateLocal
      directives/           # RoleAccess directive
    features/
      auth/                 # Login, Register, Forgot Password pages
      dashboard/            # Summary cards, charts
      accounts/             # Chart of Accounts, Ledger
      transactions/         # Income, Expense, Journal Entries
      invoices/             # Create, Send, Track Invoices
      reports/              # P&L, Balance Sheet, Cash Flow
      settings/             # Tenant config, Users, Roles
    store/                  # NgRx Signals or signal-based state slices
  environments/             # environment.ts / environment.prod.ts
  assets/
  theme/
    variables.scss
  global.scss
```

---

## Environment Variables

Create a `.env` file at the project root (see `.env.example`):

| Variable | Description | Example |
|---|---|---|
| `API_BASE_URL` | Backend REST API base URL | `https://api.example.com/v1` |
| `APP_ENV` | Runtime environment | `development` \| `production` |
| `JWT_SECRET` | JWT signing secret (server-side ref) | `your-secret` |
| `DEFAULT_CURRENCY` | Default currency code | `USD` |
| `SUPPORTED_CURRENCIES` | Comma-separated currency list | `USD,EUR,GBP,INR` |
| `TENANT_HEADER` | HTTP header name for tenant ID | `X-Tenant-ID` |
| `SENTRY_DSN` | Error tracking DSN (optional) | `https://...@sentry.io/...` |

> Environment values are injected into `src/environments/environment.ts` at build time via the Angular build system. Never commit `.env` to version control.

---

## Architecture Notes

- **Multi-tenancy**: Every HTTP request carries the active tenant ID in a custom header (`X-Tenant-ID`) via an Angular HTTP interceptor.
- **Auth**: JWT access token + refresh token flow. Tokens stored in Capacitor Preferences (native) or `localStorage` (web). Route guards enforce authentication and role-based access.
- **Roles**: `Admin`, `Accountant`, `Viewer`. A `RoleGuard` and `RoleAccess` structural directive gate features.
- **Double-entry accounting**: Every transaction creates balanced debit/credit journal entries enforced on the backend and validated on the client.
- **Offline support**: Capacitor Preferences cache the last-fetched chart of accounts and draft invoices for offline viewing.

---

## License

MIT
