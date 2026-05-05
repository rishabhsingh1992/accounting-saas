# TASKS — Multi-Tenant Accounting SaaS

> Format: `[ ] PRIORITY | CATEGORY | Description | File`
>
> Priority: **P0** = must-have / blocker · **P1** = core feature · **P2** = important · **P3** = nice-to-have

---

## Target Folder Structure

```
src/
  app/
    core/
      auth/
      tenant/
      guards/
      interceptors/
    shared/
      components/
      pipes/
      directives/
    features/
      auth/
      dashboard/
      accounts/
      transactions/
      invoices/
      reports/
      settings/
    store/
  environments/
  assets/
  theme/
```

---

## P0 — Foundation (do these first)

- [ ] P0 | SCAFFOLD | Create folder skeleton (core, shared, features, store) | `src/app/`
- [ ] P0 | CONFIG | Replace placeholder app ID and name in Capacitor config | `capacitor.config.ts`
- [ ] P0 | CONFIG | Add `apiBaseUrl`, `tenantHeader`, `defaultCurrency` to environment files | `src/environments/environment.ts`
- [ ] P0 | CONFIG | Create `.env.example` with all required variable keys | `.env.example`
- [ ] P0 | ROUTING | Define top-level lazy routes for all feature modules | `src/app/app.routes.ts`

---

## P0 — Core: Auth

- [ ] P0 | AUTH | Create `AuthService` (login, logout, refresh token, token storage via Capacitor Preferences) | `src/app/core/auth/auth.service.ts`
- [ ] P0 | AUTH | Create `AuthGuard` (redirects unauthenticated users to `/auth/login`) | `src/app/core/guards/auth.guard.ts`
- [ ] P0 | AUTH | Create `JwtInterceptor` (attaches `Authorization: Bearer <token>` to every request) | `src/app/core/interceptors/jwt.interceptor.ts`
- [ ] P0 | AUTH | Create `TokenRefreshInterceptor` (catches 401, refreshes token, retries request) | `src/app/core/interceptors/token-refresh.interceptor.ts`
- [ ] P0 | AUTH | Build Login page (email + password form, validation, loading state) | `src/app/features/auth/login/login.page.ts`
- [ ] P0 | AUTH | Build Register page (name, email, password, tenant name) | `src/app/features/auth/register/register.page.ts`
- [ ] P0 | AUTH | Build Forgot Password page (email field, send reset link) | `src/app/features/auth/forgot-password/forgot-password.page.ts`
- [ ] P0 | AUTH | Lazy-load auth feature routes | `src/app/features/auth/auth.routes.ts`

---

## P0 — Core: Multi-Tenancy

- [ ] P0 | TENANT | Create `TenantService` (store/retrieve active tenant ID, expose as signal) | `src/app/core/tenant/tenant.service.ts`
- [ ] P0 | TENANT | Create `TenantInterceptor` (injects `X-Tenant-ID` header on every outbound request) | `src/app/core/interceptors/tenant.interceptor.ts`
- [ ] P0 | TENANT | Register both interceptors in `app.config.ts` provider chain | `src/app/app.config.ts`

---

## P0 — Core: Role-Based Access

- [ ] P0 | RBAC | Define `Role` enum (`Admin`, `Accountant`, `Viewer`) | `src/app/core/auth/role.enum.ts`
- [ ] P0 | RBAC | Create `RoleGuard` (reads roles from JWT claims, blocks unauthorized routes) | `src/app/core/guards/role.guard.ts`
- [ ] P0 | RBAC | Create `RoleAccessDirective` (structural directive to show/hide UI elements by role) | `src/app/shared/directives/role-access.directive.ts`

---

## P1 — Chart of Accounts

- [ ] P1 | ACCOUNTS | Create `AccountsService` (CRUD against `/accounts` endpoint) | `src/app/features/accounts/accounts.service.ts`
- [ ] P1 | ACCOUNTS | Build Chart of Accounts list page (ion-list, search, filter by type) | `src/app/features/accounts/account-list/account-list.page.ts`
- [ ] P1 | ACCOUNTS | Build Account Detail/Edit page (form: name, type, currency, parent account) | `src/app/features/accounts/account-detail/account-detail.page.ts`
- [ ] P1 | ACCOUNTS | Build Ledger view for a single account (paginated transaction history) | `src/app/features/accounts/ledger/ledger.page.ts`
- [ ] P1 | ACCOUNTS | Add skeleton loaders to list and detail pages | `src/app/features/accounts/`

---

## P1 — Transactions & Journal Entries

- [ ] P1 | TRANSACTIONS | Create `TransactionService` (create, list, delete transactions) | `src/app/features/transactions/transaction.service.ts`
- [ ] P1 | TRANSACTIONS | Build Income entry page (account selector, amount, date, memo) | `src/app/features/transactions/income/income.page.ts`
- [ ] P1 | TRANSACTIONS | Build Expense entry page | `src/app/features/transactions/expense/expense.page.ts`
- [ ] P1 | TRANSACTIONS | Build Journal Entry page (multi-line debit/credit rows, balance validation) | `src/app/features/transactions/journal-entry/journal-entry.page.ts`
- [ ] P1 | TRANSACTIONS | Enforce double-entry balance check before submission (debits === credits) | `src/app/features/transactions/journal-entry/journal-entry.page.ts`
- [ ] P1 | TRANSACTIONS | Build Transaction List page (date range filter, account filter, search) | `src/app/features/transactions/transaction-list/transaction-list.page.ts`

---

## P1 — Dashboard

- [ ] P1 | DASHBOARD | Build Dashboard page with summary cards (total income, expenses, net profit) | `src/app/features/dashboard/dashboard.page.ts`
- [ ] P1 | DASHBOARD | Add monthly trend chart (use `@angular/charts` or `chart.js` via CDN) | `src/app/features/dashboard/dashboard.page.ts`
- [ ] P1 | DASHBOARD | Implement skeleton loaders for cards and chart while data loads | `src/app/features/dashboard/dashboard.page.ts`

---

## P1 — Invoices

- [ ] P1 | INVOICES | Create `InvoiceService` (CRUD + status transitions: draft → sent → paid) | `src/app/features/invoices/invoice.service.ts`
- [ ] P1 | INVOICES | Build Invoice List page (status filter, search by client/number) | `src/app/features/invoices/invoice-list/invoice-list.page.ts`
- [ ] P1 | INVOICES | Build Create Invoice page (line items, tax, discount, due date, currency) | `src/app/features/invoices/invoice-create/invoice-create.page.ts`
- [ ] P1 | INVOICES | Build Invoice Detail page (view, mark as sent/paid, download PDF) | `src/app/features/invoices/invoice-detail/invoice-detail.page.ts`
- [ ] P1 | INVOICES | Implement PDF export (use `@capacitor/filesystem` + `jspdf` for native, `window.print()` for web) | `src/app/features/invoices/invoice-detail/invoice-detail.page.ts`

---

## P1 — Reports

- [ ] P1 | REPORTS | Create `ReportsService` (fetch P&L, Balance Sheet, Cash Flow from API) | `src/app/features/reports/reports.service.ts`
- [ ] P1 | REPORTS | Build P&L Report page (date range picker, income vs expense breakdown) | `src/app/features/reports/profit-loss/profit-loss.page.ts`
- [ ] P1 | REPORTS | Build Balance Sheet page (assets, liabilities, equity at a point in time) | `src/app/features/reports/balance-sheet/balance-sheet.page.ts`
- [ ] P1 | REPORTS | Build Cash Flow Statement page | `src/app/features/reports/cash-flow/cash-flow.page.ts`
- [ ] P1 | REPORTS | Add export to CSV for all reports | `src/app/features/reports/`

---

## P2 — Settings

- [ ] P2 | SETTINGS | Build Tenant Settings page (company name, logo upload, default currency) | `src/app/features/settings/tenant/tenant-settings.page.ts`
- [ ] P2 | SETTINGS | Build User Management page (list users, invite, deactivate) — Admin only | `src/app/features/settings/users/user-management.page.ts`
- [ ] P2 | SETTINGS | Build Role Assignment page (assign roles to users) — Admin only | `src/app/features/settings/roles/role-assignment.page.ts`
- [ ] P2 | SETTINGS | Build Profile page (change name, email, password) | `src/app/features/settings/profile/profile.page.ts`

---

## P2 — Multi-Currency

- [ ] P2 | CURRENCY | Create `CurrencyService` (fetch exchange rates, convert amounts) | `src/app/core/currency/currency.service.ts`
- [ ] P2 | CURRENCY | Create `CurrencyFormatPipe` (formats number with currency symbol and locale) | `src/app/shared/pipes/currency-format.pipe.ts`
- [ ] P2 | CURRENCY | Add currency selector to transaction and invoice forms | `src/app/shared/components/currency-select/currency-select.component.ts`
- [ ] P2 | CURRENCY | Store preferred currency in Capacitor Preferences and apply globally | `src/app/core/currency/currency.service.ts`

---

## P2 — Shared Components

- [ ] P2 | SHARED | Create `SkeletonCardComponent` (configurable rows/columns ion-skeleton-text) | `src/app/shared/components/skeleton-card/skeleton-card.component.ts`
- [ ] P2 | SHARED | Create `EmptyStateComponent` (illustration + message + optional CTA button) | `src/app/shared/components/empty-state/empty-state.component.ts`
- [ ] P2 | SHARED | Create `ErrorBannerComponent` (dismissible ion-toast wrapper for API errors) | `src/app/shared/components/error-banner/error-banner.component.ts`
- [ ] P2 | SHARED | Create `ConfirmDialogComponent` (reusable ion-alert wrapper) | `src/app/shared/components/confirm-dialog/confirm-dialog.component.ts`
- [ ] P2 | SHARED | Create `DateLocalPipe` (formats ISO date to locale string) | `src/app/shared/pipes/date-local.pipe.ts`
- [ ] P2 | SHARED | Create `AccountSelectComponent` (searchable ion-select backed by accounts list) | `src/app/shared/components/account-select/account-select.component.ts`

---

## P2 — State Management

- [ ] P2 | STORE | Install and configure NgRx Signals (or Angular Signals store) | `src/app/store/`
- [ ] P2 | STORE | Create Auth state slice (currentUser, isAuthenticated, token expiry) | `src/app/store/auth.store.ts`
- [ ] P2 | STORE | Create Accounts state slice (list, loading, error, selectedAccount) | `src/app/store/accounts.store.ts`
- [ ] P2 | STORE | Create Transactions state slice | `src/app/store/transactions.store.ts`
- [ ] P2 | STORE | Create Invoices state slice | `src/app/store/invoices.store.ts`

---

## P2 — Offline Support

- [ ] P2 | OFFLINE | Cache chart of accounts in Capacitor Preferences on first load | `src/app/features/accounts/accounts.service.ts`
- [ ] P2 | OFFLINE | Cache draft invoices locally and sync on reconnect | `src/app/features/invoices/invoice.service.ts`
- [ ] P2 | OFFLINE | Show "You are offline" banner when network is unavailable | `src/app/shared/components/error-banner/error-banner.component.ts`

---

## P3 — Polish & DX

- [ ] P3 | DX | Add Husky pre-commit hook running lint + tests | `.husky/pre-commit`
- [ ] P3 | DX | Set up Sentry error tracking (import in `main.ts`, configure DSN from env) | `src/main.ts`
- [ ] P3 | DX | Write unit tests for `AuthService`, `TenantInterceptor`, `JwtInterceptor` | `src/app/core/`
- [ ] P3 | DX | Write unit tests for `CurrencyFormatPipe`, `DateLocalPipe` | `src/app/shared/pipes/`
- [ ] P3 | DX | Add `@capacitor/splash-screen` and configure native splash + icon assets | `capacitor.config.ts`
- [ ] P3 | DX | Configure Ionic dark mode toggle and persist preference via Capacitor Preferences | `src/app/features/settings/profile/profile.page.ts`
- [ ] P3 | DX | Add pull-to-refresh (`ion-refresher`) to all list pages | `src/app/features/`
- [ ] P3 | DX | Add infinite scroll (`ion-infinite-scroll`) to Transaction List and Invoice List | `src/app/features/transactions/` · `src/app/features/invoices/`
