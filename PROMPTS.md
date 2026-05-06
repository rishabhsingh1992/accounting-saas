# MVP Atomic Prompts — Multi-Tenant Accounting SaaS

Each prompt below is self-contained and targets a single file or closely related group of files. Execute them in order within each priority tier. P0 prompts must all be done before starting P1, and so on.

---

## P0-01 — Folder Skeleton

```
Create the following empty placeholder files (with minimal barrel export content) to establish the folder structure for the Angular 20 + Ionic 8 project at /home/user/accounting-saas:

src/app/core/auth/.gitkeep
src/app/core/tenant/.gitkeep
src/app/core/guards/.gitkeep
src/app/core/interceptors/.gitkeep
src/app/shared/components/.gitkeep
src/app/shared/pipes/.gitkeep
src/app/shared/directives/.gitkeep
src/app/features/auth/.gitkeep
src/app/features/dashboard/.gitkeep
src/app/features/accounts/.gitkeep
src/app/features/transactions/.gitkeep
src/app/features/invoices/.gitkeep
src/app/features/reports/.gitkeep
src/app/features/settings/.gitkeep
src/app/store/.gitkeep

Just create the directories with .gitkeep files. Do not create any TypeScript files yet.
```

---

## P0-02 — Environment Config

```
Update the environment configuration for the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

1. Replace src/environments/environment.ts with:
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/v1',
  appEnv: 'development',
  defaultCurrency: 'USD',
  supportedCurrencies: ['USD', 'EUR', 'GBP', 'INR'],
  tenantHeader: 'X-Tenant-ID',
  sentryDsn: '',
};

2. Replace src/environments/environment.prod.ts with the same shape but production: true and apiBaseUrl: '' (empty string placeholder).

3. Create .env.example at the project root with these keys (no values):
API_BASE_URL=
APP_ENV=
DEFAULT_CURRENCY=
SUPPORTED_CURRENCIES=
TENANT_HEADER=
SENTRY_DSN=

4. Update capacitor.config.ts: change appId from 'io.ionic.starter' to 'com.accountingsaas.app' and appName to 'AccountingSaaS'.
```

---

## P0-03 — Role Enum

```
Create src/app/core/auth/role.enum.ts in the Angular 20 project at /home/user/accounting-saas.

Define and export a TypeScript enum named Role with three members: Admin = 'Admin', Accountant = 'Accountant', Viewer = 'Viewer'.

This file has no dependencies. Keep it minimal — enum only, no extra code.
```

---

## P0-04 — AuthService

```
Create src/app/core/auth/auth.service.ts in the Angular 20 + Ionic 8 + Capacitor project at /home/user/accounting-saas.

Requirements:
- Use Angular's injectable({ providedIn: 'root' }) pattern (standalone, no NgModules).
- Inject HttpClient.
- Use Capacitor Preferences (@capacitor/preferences) for token storage — import { Preferences } from '@capacitor/preferences'.
- The service must expose:
  - currentUser: signal<UserProfile | null> (Angular signal, not BehaviorSubject)
  - isAuthenticated: computed(() => currentUser() !== null)
  - async login(email: string, password: string): Promise<void> — POST to environment.apiBaseUrl + '/auth/login', store access_token and refresh_token in Preferences, decode JWT payload to set currentUser signal
  - async register(name: string, email: string, password: string, tenantName: string): Promise<void> — POST to '/auth/register'
  - async logout(): Promise<void> — remove tokens from Preferences, set currentUser to null
  - async refreshToken(): Promise<string> — POST to '/auth/refresh' with refresh_token, store new access_token, return it
  - async loadUserFromStorage(): Promise<void> — called at app startup; reads token from Preferences, decodes payload, sets currentUser
  - getAccessToken(): Promise<string | null> — reads raw token from Preferences

Define a UserProfile interface in the same file: { id: string; name: string; email: string; role: Role; tenantId: string }.

Import Role from './role.enum'. Import environment from 'src/environments/environment'.

Use firstValueFrom(this.http.post(...)) to convert observables to promises.
```

---

## P0-05 — TenantService

```
Create src/app/core/tenant/tenant.service.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- injectable({ providedIn: 'root' })
- Inject AuthService from '../auth/auth.service'
- Expose: activeTenantId: computed(() => authService.currentUser()?.tenantId ?? null)
- Expose: setTenantId(id: string): void — for future manual override; store in a private signal _tenantId
- The computed activeTenantId should prefer _tenantId() when set, falling back to authService.currentUser()?.tenantId

Keep it minimal. No HTTP calls in this service.
```

---

## P0-06 — JWT Interceptor

```
Create src/app/core/interceptors/jwt.interceptor.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- Use the functional interceptor pattern: export const jwtInterceptor: HttpInterceptorFn = (req, next) => { ... }
- Inject AuthService using inject(AuthService)
- Before passing the request, call authService.getAccessToken() (it returns Promise<string | null>); convert with await (use async arrow function)
- If a token exists, clone the request with headers.set('Authorization', \`Bearer \${token}\`)
- Skip adding the header if the URL includes '/auth/login' or '/auth/register'
- Return next(clonedReq)

Import AuthService from '../auth/auth.service'. Use Angular's HttpInterceptorFn type from @angular/common/http.
```

---

## P0-07 — Token Refresh Interceptor

```
Create src/app/core/interceptors/token-refresh.interceptor.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- Functional interceptor: export const tokenRefreshInterceptor: HttpInterceptorFn
- Inject AuthService using inject(AuthService)
- Call next(req) and pipe with catchError
- If the error status is 401 and the URL does NOT include '/auth/refresh':
  - Call authService.refreshToken() (returns Promise<string>)
  - On success: retry the original request with the new token in Authorization header
  - On failure: call authService.logout() and throwError(() => error)
- For all other errors: re-throw unchanged
- Use from(promise).pipe(switchMap(...)) to handle the async refresh inside the RxJS chain
```

---

## P0-08 — Tenant Interceptor

```
Create src/app/core/interceptors/tenant.interceptor.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- Functional interceptor: export const tenantInterceptor: HttpInterceptorFn
- Inject TenantService using inject(TenantService) from '../tenant/tenant.service'
- Read tenantId = tenantService.activeTenantId()
- If tenantId is non-null, clone the request with headers.set(environment.tenantHeader, tenantId)
- Always call next(cloned or original req)
- Import environment from src/environments/environment
```

---

## P0-09 — Auth Guard & Role Guard

```
Create two guard files in the Angular 20 project at /home/user/accounting-saas.

FILE 1: src/app/core/guards/auth.guard.ts
- Functional guard: export const authGuard: CanActivateFn
- Inject AuthService and Router
- If authService.isAuthenticated() is true, return true
- Otherwise navigate to '/auth/login' and return false

FILE 2: src/app/core/guards/role.guard.ts
- Functional guard: export const roleGuard: CanActivateFn
- Inject AuthService and Router
- Read required roles from route.data['roles'] as Role[]
- Read current user role from authService.currentUser()?.role
- If the user's role is in the required roles array, return true
- Otherwise navigate to '/dashboard' and return false
- Import Role from '../auth/role.enum'
```

---

## P0-10 — RoleAccess Directive

```
Create src/app/shared/directives/role-access.directive.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- Standalone structural directive: @Directive({ selector: '[appRoleAccess]', standalone: true })
- Input: appRoleAccess: Role[] (the roles that may see the element)
- Inject AuthService and ViewContainerRef and TemplateRef
- Use an effect() that watches authService.currentUser() and shows/hides the host element based on whether the current user's role is in the input roles array
- If allowed: viewContainerRef.createEmbeddedView(templateRef)
- If not allowed: viewContainerRef.clear()
- Import Role from '../../core/auth/role.enum'
- Import AuthService from '../../core/auth/auth.service'
```

---

## P0-11 — App Config (Providers)

```
Create src/app/app.config.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- Export const appConfig: ApplicationConfig
- Provide:
  - provideRouter(routes) — import routes from './app.routes'
  - provideHttpClient(withInterceptors([jwtInterceptor, tokenRefreshInterceptor, tenantInterceptor]))
  - provideAnimations() (or provideAnimationsAsync())
- Import the three interceptors from their respective files in core/interceptors/
- Import provideHttpClient, withInterceptors from @angular/common/http
- Import ApplicationConfig, provideRouter from @angular/core/... as appropriate for Angular 20

Then update src/main.ts to pass appConfig to bootstrapApplication(AppComponent, appConfig). Check the current main.ts first — it may already call bootstrapApplication; just ensure appConfig is wired in.
```

---

## P0-12 — App Routing (Lazy Feature Routes)

```
Replace the content of src/app/app.routes.ts in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

Define top-level lazy routes:
- '' → redirect to '/dashboard'
- 'auth' → loadChildren(() => import('./features/auth/auth.routes').then(m => m.authRoutes)), no guard
- 'dashboard' → loadChildren(() => import('./features/dashboard/dashboard.routes').then(m => m.dashboardRoutes)), canActivate: [authGuard]
- 'accounts' → loadChildren(() => import('./features/accounts/accounts.routes').then(m => m.accountsRoutes)), canActivate: [authGuard]
- 'transactions' → loadChildren(() => import('./features/transactions/transactions.routes').then(m => m.transactionsRoutes)), canActivate: [authGuard]
- 'invoices' → loadChildren(() => import('./features/invoices/invoices.routes').then(m => m.invoicesRoutes)), canActivate: [authGuard]
- 'reports' → loadChildren(() => import('./features/reports/reports.routes').then(m => m.reportsRoutes)), canActivate: [authGuard]
- 'settings' → loadChildren(() => import('./features/settings/settings.routes').then(m => m.settingsRoutes)), canActivate: [authGuard]

Import authGuard from './core/guards/auth.guard'.
Export the array as Routes named 'routes'.
```

---

## P0-13 — Auth Pages & Routes

```
Create the auth feature pages for the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

FILE 1: src/app/features/auth/auth.routes.ts
Routes array exported as authRoutes:
- '' → redirect to 'login'
- 'login' → lazy load LoginPage
- 'register' → lazy load RegisterPage
- 'forgot-password' → lazy load ForgotPasswordPage

FILE 2: src/app/features/auth/login/login.page.ts + login.page.html
- Standalone IonPage component
- Reactive form: email (required, email validator) + password (required, minLength 8)
- Calls authService.login(email, password) on submit
- On success: router.navigate(['/dashboard'])
- On error: show error message in template
- Loading state: disable button and show ion-spinner while request is in flight
- HTML: IonHeader with title "Sign In", IonContent with IonCard containing the form, IonInput fields, IonButton submit, link to /auth/register

FILE 3: src/app/features/auth/register/register.page.ts + register.page.html
- Same pattern as login
- Form fields: name (required), email (required, email), password (required, minLength 8), tenantName (required)
- Calls authService.register(name, email, password, tenantName)
- On success: router.navigate(['/auth/login'])
- HTML: IonHeader "Create Account", form in IonCard, link back to login

FILE 4: src/app/features/auth/forgot-password/forgot-password.page.ts + forgot-password.page.html
- Form: email only
- POST to authService (add a sendPasswordReset(email) method inline or call http directly)
- On success: show success toast "Check your email for a reset link"
- HTML: IonHeader "Forgot Password", simple form

All components must be standalone and import the Ionic components they use directly.
```

---

## P0-14 — App Startup: Load User

```
Update src/app/app.component.ts in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

On component init (using the inject pattern, not constructor DI in class):
- Inject AuthService
- Call authService.loadUserFromStorage() inside an async ngOnInit or APP_INITIALIZER

Preferred approach: add APP_INITIALIZER to app.config.ts:
providers: [
  ...,
  {
    provide: APP_INITIALIZER,
    useFactory: (auth: AuthService) => () => auth.loadUserFromStorage(),
    deps: [AuthService],
    multi: true,
  }
]

The app.component.ts itself should just be a minimal IonApp wrapper with IonRouterOutlet. Make sure it is a standalone component and imports IonApp and IonRouterOutlet from @ionic/angular/standalone.
```

---

## P1-01 — Shared Components

```
Create four shared UI components in the Angular 20 + Ionic 8 project at /home/user/accounting-saas. All must be standalone components.

FILE 1: src/app/shared/components/skeleton-card/skeleton-card.component.ts + .html
- Inputs: rows: number = 3, showAvatar: boolean = false
- Renders ion-list with ion-item + ion-skeleton-text rows
- If showAvatar is true, add an ion-avatar ion-skeleton-text at the start of the first item

FILE 2: src/app/shared/components/empty-state/empty-state.component.ts + .html
- Inputs: message: string, ctaLabel?: string, ctaRoute?: string
- Renders a centered div with an ion-icon (document-outline), the message, and optionally an ion-button with routerLink to ctaRoute

FILE 3: src/app/shared/components/error-banner/error-banner.component.ts + .html
- Input: message: string
- Output: dismissed: EventEmitter<void>
- Renders ion-item with color="danger", the message, and a close ion-button
- Clicking close emits dismissed

FILE 4: src/app/shared/components/confirm-dialog/confirm-dialog.service.ts
- Injectable service that wraps AlertController from @ionic/angular/standalone
- Method: async confirm(header: string, message: string): Promise<boolean>
- Creates and presents an ion-alert with Cancel/Confirm buttons, resolves with true on Confirm

Export all four from src/app/shared/components/index.ts barrel file.
```

---

## P1-02 — Shared Pipes & Account Select

```
Create two pipes and one component in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

FILE 1: src/app/shared/pipes/currency-format.pipe.ts
- Standalone pipe: @Pipe({ name: 'currencyFormat', standalone: true })
- transform(value: number, currencyCode: string = 'USD', locale: string = 'en-US'): string
- Use Intl.NumberFormat(locale, { style: 'currency', currency: currencyCode }).format(value)

FILE 2: src/app/shared/pipes/date-local.pipe.ts
- Standalone pipe: @Pipe({ name: 'dateLocal', standalone: true })
- transform(value: string | Date, format: 'short' | 'long' = 'short'): string
- Use Intl.DateTimeFormat with dateStyle: format

FILE 3: src/app/shared/components/account-select/account-select.component.ts + .html
- Standalone component
- Input: selectedAccountId: string | null
- Output: accountSelected: EventEmitter<string>
- Inject AccountsService (from features/accounts/accounts.service — use a forward-compatible import path; the service will be created in P1-03)
- On init, load accounts list; expose as a signal
- Render ion-select with ion-select-options for each account
- On change emit the selected account id

Export pipes from src/app/shared/pipes/index.ts barrel.
```

---

## P1-03 — AccountsService

```
Create src/app/features/accounts/accounts.service.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- injectable({ providedIn: 'root' })
- Inject HttpClient and environment
- Define Account interface in the same file:
  { id: string; name: string; type: 'asset' | 'liability' | 'equity' | 'income' | 'expense'; currency: string; parentId: string | null; balance: number; tenantId: string }
- Methods:
  - getAccounts(type?: string): Observable<Account[]> — GET environment.apiBaseUrl + '/accounts' with optional ?type= query param
  - getAccount(id: string): Observable<Account> — GET '/accounts/:id'
  - createAccount(payload: Omit<Account, 'id' | 'balance' | 'tenantId'>): Observable<Account> — POST '/accounts'
  - updateAccount(id: string, payload: Partial<Account>): Observable<Account> — PATCH '/accounts/:id'
  - deleteAccount(id: string): Observable<void> — DELETE '/accounts/:id'
  - getLedger(accountId: string, page: number = 1, limit: number = 20): Observable<{ entries: LedgerEntry[]; total: number }> — GET '/accounts/:id/ledger'
- Define LedgerEntry interface: { id: string; date: string; description: string; debit: number; credit: number; balance: number }
- Also add offline caching: after getAccounts() succeeds, save the result to Capacitor Preferences under key 'cache_accounts'. Add a getCachedAccounts(): Promise<Account[]> method.
```

---

## P1-04 — Accounts Feature Routes & Pages

```
Create the accounts feature in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

FILE 1: src/app/features/accounts/accounts.routes.ts
Routes exported as accountsRoutes:
- '' → AccountListPage
- 'new' → AccountDetailPage
- ':id' → AccountDetailPage
- ':id/ledger' → LedgerPage

FILE 2: src/app/features/accounts/account-list/account-list.page.ts + .html
- Standalone IonPage
- Inject AccountsService
- On init: call getAccounts(), expose as signal; show SkeletonCardComponent while loading
- ion-searchbar for filtering by name (client-side filter)
- ion-segment for type filter (All / Asset / Liability / Equity / Income / Expense)
- ion-list of accounts: each row shows name, type badge, balance (using CurrencyFormatPipe)
- Tapping a row navigates to '/accounts/:id'
- FAB button navigates to '/accounts/new'
- Show EmptyStateComponent when list is empty
- ion-refresher (pull-to-refresh) that reloads the list

FILE 3: src/app/features/accounts/account-detail/account-detail.page.ts + .html
- Standalone IonPage
- Inject ActivatedRoute, AccountsService, Router
- If route has :id param, load account and populate form; title = "Edit Account"
- If no param ('new'), blank form; title = "New Account"
- Reactive form fields: name (required), type (required, ion-select), currency (required, defaults to environment.defaultCurrency), parentId (optional, AccountSelectComponent)
- Save calls createAccount or updateAccount based on mode; navigate back on success
- Delete button (edit mode only) calls deleteAccount with ConfirmDialogService confirmation; Admin-only visibility using RoleAccessDirective

FILE 4: src/app/features/accounts/ledger/ledger.page.ts + .html
- Standalone IonPage
- Inject ActivatedRoute, AccountsService
- Load account name for header, then load ledger page 1
- ion-list of ledger entries: date (DateLocalPipe), description, debit, credit, running balance
- ion-infinite-scroll that appends the next page on reach
- SkeletonCardComponent while first page loads
```

---

## P1-05 — TransactionService

```
Create src/app/features/transactions/transaction.service.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- injectable({ providedIn: 'root' })
- Inject HttpClient and environment
- Define interfaces in the same file:
  - JournalLine: { accountId: string; debit: number; credit: number; memo?: string }
  - Transaction: { id: string; date: string; reference: string; lines: JournalLine[]; type: 'income' | 'expense' | 'journal'; tenantId: string; createdAt: string }
  - TransactionFilter: { startDate?: string; endDate?: string; accountId?: string; type?: string; search?: string; page?: number; limit?: number }
- Methods:
  - createTransaction(payload: Omit<Transaction, 'id' | 'tenantId' | 'createdAt'>): Observable<Transaction> — POST '/transactions'
  - getTransactions(filter?: TransactionFilter): Observable<{ items: Transaction[]; total: number }> — GET '/transactions' with query params
  - getTransaction(id: string): Observable<Transaction> — GET '/transactions/:id'
  - deleteTransaction(id: string): Observable<void> — DELETE '/transactions/:id'
- Add a client-side validation helper: validateDoubleEntry(lines: JournalLine[]): boolean — returns true if sum of debits === sum of credits (compare with Math.round to handle float precision)
```

---

## P1-06 — Transaction Pages

```
Create the transactions feature pages in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

FILE 1: src/app/features/transactions/transactions.routes.ts
Routes exported as transactionsRoutes:
- '' → TransactionListPage
- 'income' → IncomePage
- 'expense' → ExpensePage
- 'journal' → JournalEntryPage

FILE 2: src/app/features/transactions/income/income.page.ts + .html
- Reactive form: accountId (required, AccountSelectComponent filtered to income accounts), amount (required, min 0.01), date (required, defaults to today), memo (optional)
- On submit: build a two-line journal entry (debit cash/bank account, credit income account) and call transactionService.createTransaction()
- Success: show success toast, reset form
- HTML: IonHeader "New Income", IonContent with form in IonCard

FILE 3: src/app/features/transactions/expense/expense.page.ts + .html
- Same pattern as income but for expenses
- Form: expenseAccountId, paymentAccountId, amount, date, memo
- Builds debit on expense account, credit on payment account

FILE 4: src/app/features/transactions/journal-entry/journal-entry.page.ts + .html
- Dynamic form: array of journal lines, each with accountId (AccountSelectComponent), debit number input, credit number input, memo
- Minimum 2 lines; add/remove line buttons
- Running totals bar at bottom: "Debits: X | Credits: Y" — turns red if unbalanced
- Submit button disabled if transactionService.validateDoubleEntry(lines) returns false
- On submit: POST the journal entry; success → navigate to '/transactions'

FILE 5: src/app/features/transactions/transaction-list/transaction-list.page.ts + .html
- ion-list of transactions; each row shows date, reference, type badge, total amount
- Filter toolbar: date range (two ion-datetime popover triggers), type segment, search bar
- ion-refresher for pull-to-refresh; ion-infinite-scroll for pagination
- SkeletonCardComponent while loading; EmptyStateComponent when empty
- Swipe-to-delete with ConfirmDialogService confirmation (Admin/Accountant only via RoleAccessDirective)
```

---

## P1-07 — Dashboard Page

```
Create the dashboard feature in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

FILE 1: src/app/features/dashboard/dashboard.routes.ts
Routes exported as dashboardRoutes:
- '' → DashboardPage

FILE 2: src/app/features/dashboard/dashboard.page.ts + dashboard.page.html + dashboard.page.scss

The dashboard makes two API calls:
- GET environment.apiBaseUrl + '/reports/summary?period=month' → { totalIncome: number; totalExpenses: number; netProfit: number; currency: string }
- GET environment.apiBaseUrl + '/reports/trend?months=6' → { labels: string[]; income: number[]; expenses: number[] }

Template structure:
- IonHeader with "Dashboard" title and current date in subtitle
- IonContent with ion-refresher
- Three summary IonCard elements in a CSS grid (ion-grid/ion-row/ion-col):
  - Total Income (green color, trending-up icon)
  - Total Expenses (red color, trending-down icon)
  - Net Profit (blue color, calculator icon)
  - Each card shows the value formatted with CurrencyFormatPipe and a SkeletonCardComponent (rows=1) while loading
- A chart card below: use Chart.js loaded via dynamic import (import('chart.js/auto')) to render a line chart on a canvas element
  - Chart datasets: Income line (green) and Expenses line (red) over the 6-month labels
  - Destroy and re-create the chart on refresh
- Show SkeletonCardComponent (rows=4) for the chart area while trend data is loading

Inject HttpClient directly in the dashboard component (no separate service needed for these summary endpoints).
```

---

## P1-08 — InvoiceService

```
Create src/app/features/invoices/invoice.service.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- injectable({ providedIn: 'root' })
- Inject HttpClient, environment, and (from @capacitor/preferences) Preferences for offline draft caching
- Define interfaces:
  - InvoiceLineItem: { description: string; quantity: number; unitPrice: number; taxRate: number }
  - Invoice: { id: string; number: string; clientName: string; clientEmail: string; date: string; dueDate: string; lineItems: InvoiceLineItem[]; currency: string; status: 'draft' | 'sent' | 'paid' | 'overdue'; tenantId: string; subtotal: number; taxTotal: number; total: number }
- Methods:
  - getInvoices(status?: string, search?: string, page?: number): Observable<{ items: Invoice[]; total: number }>
  - getInvoice(id: string): Observable<Invoice>
  - createInvoice(payload: Omit<Invoice, 'id' | 'number' | 'tenantId' | 'subtotal' | 'taxTotal' | 'total'>): Observable<Invoice>
  - updateInvoice(id: string, payload: Partial<Invoice>): Observable<Invoice>
  - deleteInvoice(id: string): Observable<void>
  - markAsSent(id: string): Observable<Invoice> — PATCH '/invoices/:id/status' with { status: 'sent' }
  - markAsPaid(id: string): Observable<Invoice> — same pattern
  - saveDraftOffline(invoice: Partial<Invoice>): Promise<void> — stores in Capacitor Preferences under 'draft_invoice'
  - getDraftOffline(): Promise<Partial<Invoice> | null>
  - clearDraft(): Promise<void>
- Helper: calculateTotals(lineItems: InvoiceLineItem[]): { subtotal: number; taxTotal: number; total: number } — pure computation, no HTTP
```

---

## P1-09 — Invoice Pages

```
Create the invoices feature pages in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

FILE 1: src/app/features/invoices/invoices.routes.ts
Routes exported as invoicesRoutes:
- '' → InvoiceListPage
- 'new' → InvoiceCreatePage
- ':id' → InvoiceDetailPage

FILE 2: src/app/features/invoices/invoice-list/invoice-list.page.ts + .html
- ion-segment for status filter: All / Draft / Sent / Paid / Overdue
- ion-searchbar for client name / invoice number search
- ion-list: each row shows invoice number, client name, due date (DateLocalPipe), total (CurrencyFormatPipe), status color badge
- ion-refresher + ion-infinite-scroll
- FAB to navigate to '/invoices/new'
- SkeletonCardComponent while loading, EmptyStateComponent when empty

FILE 3: src/app/features/invoices/invoice-create/invoice-create.page.ts + .html
- On init, check invoiceService.getDraftOffline() and pre-populate if a draft exists (show a toast "Draft restored")
- Form fields: clientName, clientEmail, date (today default), dueDate, currency (ion-select, from environment.supportedCurrencies)
- Dynamic line items array: description, quantity, unitPrice, taxRate (%) — add/remove rows
- Auto-calculate subtotal, taxTotal, total using invoiceService.calculateTotals() reactively (use form.valueChanges or computed signal)
- Display running totals at bottom of form
- Two buttons: "Save Draft" (saves offline, shows toast) and "Create Invoice" (POST to API, navigate to list)
- Auto-save draft every 30 seconds using setInterval; clear on successful submit

FILE 4: src/app/features/invoices/invoice-detail/invoice-detail.page.ts + .html
- Load invoice by route :id
- Show all invoice fields in read-only layout
- Action buttons (based on status and role):
  - Draft → "Mark as Sent" (Accountant+Admin)
  - Sent → "Mark as Paid" (Accountant+Admin)
  - Any status → "Delete" (Admin only via RoleAccessDirective)
- "Download PDF" button: on web use window.print() targeting a print-specific CSS class; on native (Capacitor.isNativePlatform()) use jspdf to generate and save via @capacitor/filesystem
  - Install jspdf is assumed already or note it needs: npm install jspdf
  - Build a simple invoice PDF with company name placeholder, client info, line items table, totals
```

---

## P1-10 — ReportsService & Report Pages

```
Create the reports feature in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

FILE 1: src/app/features/reports/reports.service.ts
- injectable({ providedIn: 'root' })
- Inject HttpClient and environment
- Define interfaces:
  - DateRangeFilter: { startDate: string; endDate: string }
  - ProfitLossReport: { income: { accountName: string; amount: number }[]; expenses: { accountName: string; amount: number }[]; totalIncome: number; totalExpenses: number; netProfit: number; currency: string }
  - BalanceSheetReport: { assets: { accountName: string; amount: number }[]; liabilities: { accountName: string; amount: number }[]; equity: { accountName: string; amount: number }[]; totalAssets: number; totalLiabilities: number; totalEquity: number }
  - CashFlowReport: { operating: number; investing: number; financing: number; netChange: number; openingBalance: number; closingBalance: number }
- Methods:
  - getProfitLoss(filter: DateRangeFilter): Observable<ProfitLossReport>
  - getBalanceSheet(asOfDate: string): Observable<BalanceSheetReport>
  - getCashFlow(filter: DateRangeFilter): Observable<CashFlowReport>
- CSV export helper: exportToCsv(filename: string, rows: Record<string, unknown>[]): void — converts array of objects to CSV string and triggers browser download via a Blob URL

FILE 2: src/app/features/reports/reports.routes.ts
Routes exported as reportsRoutes:
- '' → redirect to 'profit-loss'
- 'profit-loss' → ProfitLossPage
- 'balance-sheet' → BalanceSheetPage
- 'cash-flow' → CashFlowPage

FILE 3: src/app/features/reports/profit-loss/profit-loss.page.ts + .html
- Date range filter: two ion-datetime inputs (startDate, endDate); "Run Report" button
- On run: call reportsService.getProfitLoss()
- Two sections: Income (green) and Expenses (red) each showing account rows with amounts
- Totals row and Net Profit highlighted
- "Export CSV" button calls reportsService.exportToCsv()
- SkeletonCardComponent while loading

FILE 4: src/app/features/reports/balance-sheet/balance-sheet.page.ts + .html
- Single ion-datetime for "as of date" (defaults to today)
- "Run Report" button calls reportsService.getBalanceSheet()
- Three accordion sections (ion-accordion-group): Assets, Liabilities, Equity
- Each section lists accounts with amounts and a section total

FILE 5: src/app/features/reports/cash-flow/cash-flow.page.ts + .html
- Date range filter like P&L
- Shows Operating / Investing / Financing / Net Change / Opening Balance / Closing Balance as IonCard rows
- "Export CSV" button
```

---

## P1-11 — Settings Feature

```
Create the settings feature pages in the Angular 20 + Ionic 8 project at /home/user/accounting-saas.

FILE 1: src/app/features/settings/settings.routes.ts
Routes exported as settingsRoutes:
- '' → redirect to 'profile'
- 'profile' → ProfilePage
- 'tenant' → TenantSettingsPage, canActivate: [roleGuard], data: { roles: [Role.Admin] }
- 'users' → UserManagementPage, canActivate: [roleGuard], data: { roles: [Role.Admin] }
- 'roles' → RoleAssignmentPage, canActivate: [roleGuard], data: { roles: [Role.Admin] }

FILE 2: src/app/features/settings/profile/profile.page.ts + .html
- Load current user from authService.currentUser()
- Form: name (pre-filled), email (pre-filled), currentPassword, newPassword, confirmPassword
- Password change: validate newPassword === confirmPassword before submit
- POST to environment.apiBaseUrl + '/auth/change-password'
- Dark mode toggle: read/write 'dark_mode' from Capacitor Preferences; apply by toggling document.body.classList.toggle('dark', enabled) 

FILE 3: src/app/features/settings/tenant/tenant-settings.page.ts + .html
- Admin only (guarded by route)
- Form: companyName, defaultCurrency (ion-select), logo upload (ion-input type="file" web, @capacitor/camera on native)
- GET /tenants/me to load current settings; PATCH /tenants/me to save

FILE 4: src/app/features/settings/users/user-management.page.ts + .html
- Admin only
- GET /users → list of users with name, email, role badge
- "Invite User" FAB: shows a modal (IonModal) with email input and role select → POST /users/invite
- Deactivate button per row with ConfirmDialogService → PATCH /users/:id/deactivate

FILE 5: src/app/features/settings/roles/role-assignment.page.ts + .html
- Admin only
- Same user list as above but with editable role ion-select per row
- On role change: PATCH /users/:id/role → show success toast
```

---

## P2-01 — CurrencyService

```
Create src/app/core/currency/currency.service.ts in the Angular 20 project at /home/user/accounting-saas.

Requirements:
- injectable({ providedIn: 'root' })
- Inject HttpClient, environment, and Capacitor Preferences
- State: preferredCurrency = signal<string>(environment.defaultCurrency)
- On construction: load 'preferred_currency' from Capacitor Preferences and set the signal if found
- Methods:
  - setPreferredCurrency(code: string): Promise<void> — saves to Preferences, updates signal
  - getExchangeRates(base: string): Observable<Record<string, number>> — GET environment.apiBaseUrl + '/currency/rates?base=' + base; cache results in a Map<string, { rates: Record<string, number>; fetchedAt: number }> to avoid re-fetching within 60 minutes
  - convert(amount: number, from: string, to: string): Observable<number> — uses getExchangeRates, maps to converted amount

Also create src/app/shared/components/currency-select/currency-select.component.ts + .html:
- Standalone component
- Input: value: string (selected currency code)
- Output: valueChange: EventEmitter<string>
- Renders ion-select with environment.supportedCurrencies as options
- Uses two-way binding compatible pattern for use with [(value)]
```

---

## P2-02 — NgRx Signals State Store

```
Set up signal-based state management in the Angular 20 project at /home/user/accounting-saas using Angular's built-in signalStore from @ngrx/signals (it is already listed in the planned stack). First check if @ngrx/signals is in package.json. If not, note that it needs to be installed with: npm install @ngrx/signals

Create the following store files:

FILE 1: src/app/store/auth.store.ts
- signalStore with state: { currentUser: UserProfile | null; isLoading: boolean; error: string | null }
- withMethods: login(email, password), logout(), loadFromStorage()
- withComputed: isAuthenticated (currentUser !== null), userRole (currentUser?.role)
- Import UserProfile from core/auth/auth.service

FILE 2: src/app/store/accounts.store.ts
- signalStore with state: { accounts: Account[]; selectedAccount: Account | null; isLoading: boolean; error: string | null }
- withMethods: loadAccounts(type?), selectAccount(id), createAccount(payload), updateAccount(id, payload), deleteAccount(id)
- withComputed: accountsByType (grouped Record<string, Account[]>)
- Import Account from features/accounts/accounts.service

FILE 3: src/app/store/transactions.store.ts
- signalStore with state: { transactions: Transaction[]; total: number; isLoading: boolean; error: string | null; filter: TransactionFilter }
- withMethods: loadTransactions(filter?), setFilter(filter), deleteTransaction(id)
- Import Transaction, TransactionFilter from features/transactions/transaction.service

FILE 4: src/app/store/invoices.store.ts
- signalStore with state: { invoices: Invoice[]; total: number; isLoading: boolean; error: string | null }
- withMethods: loadInvoices(status?, search?), createInvoice(payload), updateStatus(id, status), deleteInvoice(id)
- Import Invoice from features/invoices/invoice.service

Register all four stores in app.config.ts providers array.
```

---

## P2-03 — Offline Network Banner

```
Update src/app/shared/components/error-banner/error-banner.component.ts in the Angular 20 + Ionic 8 project at /home/user/accounting-saas to support an offline mode.

Also update src/app/app.component.ts to show a persistent offline banner.

Requirements:
1. Create src/app/core/network/network.service.ts:
   - injectable({ providedIn: 'root' })
   - isOnline = signal<boolean>(navigator.onLine)
   - In constructor: listen to window 'online' and 'offline' events and update the signal
   - On native (Capacitor.isNativePlatform()): also use @capacitor/network Network.addListener('networkStatusChange') — import { Network } from '@capacitor/network'

2. Update app.component.html to include a top-of-page banner when !networkService.isOnline():
   <div class="offline-banner" *ngIf not online>
     You are offline. Some features may be unavailable.
   </div>
   (Use @if syntax since this is Angular 17+ with control flow syntax)

3. Add .offline-banner styles in app.component.scss:
   - background: var(--ion-color-warning)
   - color: var(--ion-color-warning-contrast)
   - text-align: center
   - padding: 8px
   - font-size: 0.85rem

4. Add @capacitor/network to package.json if not present (note: run npm install @capacitor/network if needed).
```

---

## P3-01 — Unit Tests: Core Services

```
Write unit tests for three core files in the Angular 20 project at /home/user/accounting-saas using Jasmine + Karma.

FILE 1: src/app/core/auth/auth.service.spec.ts
Test cases:
- login() should call POST /auth/login and set currentUser signal on success
- login() should throw on HTTP error
- logout() should clear currentUser signal
- isAuthenticated computed should return false when currentUser is null, true when set
- getAccessToken() should return null when not stored

FILE 2: src/app/core/interceptors/jwt.interceptor.spec.ts
Test cases:
- should add Authorization header when token exists
- should NOT add Authorization header for /auth/login requests
- should NOT add Authorization header when no token stored

FILE 3: src/app/core/interceptors/tenant.interceptor.spec.ts
Test cases:
- should add X-Tenant-ID header when tenantId is set
- should not add header when no tenant active

Use TestBed, HttpClientTestingModule, and mock AuthService/TenantService with jasmine.createSpyObj. Keep tests focused and minimal.
```

---

## P3-02 — Unit Tests: Pipes

```
Write unit tests for the two shared pipes in the Angular 20 project at /home/user/accounting-saas.

FILE 1: src/app/shared/pipes/currency-format.pipe.spec.ts
Test cases:
- should format 1000 USD as '$1,000.00'
- should format 1000 EUR as '€1,000.00' (locale en-US)
- should handle 0 correctly
- should handle negative numbers

FILE 2: src/app/shared/pipes/date-local.pipe.spec.ts
Test cases:
- should format a valid ISO date string in 'short' format
- should format in 'long' format
- should handle Date objects as input

Use standard Jasmine expect().toBe()/.toContain() assertions. No TestBed needed — these are pure pipes, instantiate directly with new CurrencyFormatPipe() / new DateLocalPipe().
```

---

## P3-03 — Husky Pre-commit Hook

```
Set up Husky pre-commit hooks in the Angular 20 project at /home/user/accounting-saas.

Steps:
1. Install husky as a dev dependency: note that this requires running: npm install --save-dev husky
2. Create .husky/pre-commit file with content:
   #!/usr/bin/env sh
   . "$(dirname -- "$0")/_/husky.sh"
   npm run lint && npm test -- --watch=false --browsers=ChromeHeadless
3. Add to package.json scripts:
   "prepare": "husky install"
4. Make the pre-commit file executable (chmod +x .husky/pre-commit)

Note: do NOT run npm install or husky install — just create the files and update package.json. The user will run npm install separately.
```

---

## P3-04 — Sentry Error Tracking

```
Configure Sentry error tracking in the Angular 20 project at /home/user/accounting-saas.

Note: This requires @sentry/angular to be installed. Add it to package.json dependencies: "@sentry/angular": "^8.0.0" — but do NOT run npm install.

Update src/main.ts:
- Import * as Sentry from '@sentry/angular'
- Before bootstrapApplication(), add:
  if (environment.sentryDsn) {
    Sentry.init({
      dsn: environment.sentryDsn,
      environment: environment.appEnv,
      integrations: [Sentry.browserTracingIntegration()],
      tracesSampleRate: environment.production ? 0.2 : 1.0,
    });
  }

Update src/app/app.config.ts providers:
- Add Sentry.TraceService as a provider
- Add { provide: ErrorHandler, useValue: Sentry.createErrorHandler({ showDialog: false }) }

Import environment from src/environments/environment in main.ts.
```

---

## P3-05 — Dark Mode & Splash Screen Config

```
Two final polish tasks for the Angular 20 + Ionic 8 + Capacitor project at /home/user/accounting-saas.

TASK 1 — Dark mode persistence (update profile page):
The profile page at src/app/features/settings/profile/profile.page.ts should already have a dark mode toggle from prompt P1-11. Verify it:
- Reads 'dark_mode' preference from Capacitor Preferences on init
- Calls document.body.classList.toggle('dark', enabled) on init to apply persisted preference
- Also applies on toggle change and saves to Preferences

Additionally, update src/app/app.component.ts to also read and apply the dark mode preference on startup (before the view renders) so the preference persists across sessions.

TASK 2 — Capacitor Splash Screen:
Update capacitor.config.ts to add a plugins section:
plugins: {
  SplashScreen: {
    launchShowDuration: 2000,
    launchAutoHide: true,
    backgroundColor: '#1a73e8',
    androidSplashResourceName: 'splash',
    iosSpinnerStyle: 'large',
    spinnerColor: '#ffffff',
  },
}

Note in a comment in capacitor.config.ts that @capacitor/splash-screen must be installed (npm install @capacitor/splash-screen) and splash image assets must be placed in native project resources.

Update src/environments/environment.ts to add: appName: 'AccountingSaaS' for use in the PDF export and other branding locations.
```
