# ExpenseTracker — High-Level Design

## 1. Overview

ExpenseTracker is a personal finance web app for logging expenses and
reviewing spending patterns. It is a client-only Next.js application: all
data lives in the browser's `localStorage`, with no backend or database.

**Live app:** deployed via Vercel from `github.com/vadulasp/expense-tracker-ai`
(auto-redeploys on every push to `master`).

## 2. Goals / Non-Goals

**Goals**
- Fast, no-signup way to log and review personal expenses
- Clean, responsive UI usable on desktop and mobile
- Zero backend/infra to operate or pay for

**Non-Goals (current version)**
- Multi-user / shared household data
- Authentication or access control
- Server-side persistence, backups, or cross-device sync

These non-goals are the deliberate scope of "Path A" in the deployment plan;
see [Section 9](#9-known-limitations--future-work) for what "Path B" (shared
data) would require.

## 3. Tech Stack

| Concern          | Choice                          |
|-------------------|----------------------------------|
| Framework         | Next.js 14 (App Router)        |
| Language          | TypeScript                      |
| Styling           | Tailwind CSS                    |
| Charts            | Recharts                        |
| Icons             | lucide-react                    |
| Notifications     | react-hot-toast                 |
| Persistence       | Browser `localStorage`          |
| Hosting           | Vercel                          |
| Source control    | GitHub                          |

## 4. Architecture

Everything runs client-side. There is no API layer or database in this
version — pages talk directly to `localStorage` through a shared hook.

```
┌─────────────────────────────────────────────────────────┐
│                        Browser                          │
│                                                           │
│   ┌───────────────┐        ┌───────────────┐             │
│   │  app/page.tsx  │        │ app/expenses/  │             │
│   │  (Dashboard)   │        │  page.tsx      │             │
│   └───────┬───────┘        └───────┬───────┘             │
│           │                        │                     │
│           └──────────┬─────────────┘                     │
│                       ▼                                  │
│              hooks/useExpenses.ts                        │
│        (state, CRUD, toast feedback)                     │
│                       │                                  │
│                       ▼                                  │
│              lib/storage.ts                              │
│        (load/persist JSON, id generation)                │
│                       │                                  │
│                       ▼                                  │
│              window.localStorage                         │
│         key: "expense-tracker:expenses"                  │
└─────────────────────────────────────────────────────────┘
```

Deployment pipeline:

```
git push → GitHub (vadulasp/expense-tracker-ai) → Vercel build → live URL
```

## 5. Folder Structure

```
app/
  layout.tsx          Root shell: Navbar + Toaster
  page.tsx             Dashboard route
  expenses/page.tsx    Expenses list route
  globals.css          Tailwind entry
components/            Presentational + interactive UI pieces
hooks/
  useExpenses.ts       Single source of truth for expense state
lib/
  types.ts             Domain types (Expense, filters, sort options)
  constants.ts          Category list, colors, badge styles, storage key
  storage.ts            localStorage read/write, id generation
  seed.ts                First-run sample data generator
  utils.ts               Formatting, filtering, sorting, summary math, CSV export
```

## 6. Data Model

```ts
type Category = "Food" | "Transportation" | "Entertainment"
              | "Shopping" | "Bills" | "Other";

interface Expense {
  id: string;
  date: string;        // ISO yyyy-mm-dd
  amount: number;
  category: Category;
  description: string;
  createdAt: string;    // ISO timestamp
}
```

All expenses for a browser are stored as a single JSON array under the
`localStorage` key `expense-tracker:expenses`. There is no server-side
schema — the array shape above is the entire "database."

On first-ever load (key absent, not just empty), the app seeds itself with
~12 sample transactions (`lib/seed.ts`) so the dashboard isn't empty. If a
user later deletes all their real expenses, the array stays empty and is not
re-seeded — seeding only fires once, keyed off the key's absence.

## 7. State Management & Data Flow

- `useExpenses()` is the only piece of state management in the app. It:
  - Loads expenses from `localStorage` on mount (`isLoading` gates a skeleton state)
  - Exposes `addExpense`, `updateExpense`, `deleteExpense`, each of which
    updates React state and persists the full array back to `localStorage`
    in the same call
  - Fires a toast notification on every mutation
- Both routes (`/` and `/expenses`) call this hook independently — there is
  no global store/context. Since each page re-reads `localStorage` on
  mount, this is correct for navigation but means the two pages do not share
  live state while both are mounted (not an issue in practice: Next.js App
  Router only mounts one route at a time).
- Derived data (totals, category breakdown, monthly trend) is computed on
  the fly in `lib/utils.ts#computeSummary` from the raw expense array —
  nothing is pre-aggregated or cached.

## 8. Page / Component Design

**Dashboard (`/`)**
- `SummaryCards` — total spending, this-month spend (with vs.-last-month
  trend arrow), top category, average transaction
- `SpendingCharts` — category breakdown (donut) + last-6-months trend (bar)
- Read-only "Recent Expenses" preview (last 5, via `ExpenseList` with no
  edit/delete handlers passed — the component conditionally hides the
  Actions column when handlers are omitted)
- "Add Expense" button → `Modal` + `ExpenseForm`

**Expenses (`/expenses`)**
- `FilterBar` — free-text search, category filter, date range, sort order
- `ExpenseList` — full CRUD: edit opens `ExpenseForm` pre-filled, delete
  goes through `ConfirmDialog`
- CSV export button — exports the currently *filtered* view, not the full
  dataset, matching what's on screen
- Filtering/sorting run in-memory (`filterExpenses` / `sortExpenses`); no
  pagination since this is a personal, single-browser dataset

**Shared building blocks:** `Modal` (Escape-to-close, backdrop click,
scroll-lock), `CategoryBadge`, `LoadingState` (skeleton), `Navbar`
(active-route highlighting).

## 9. Known Limitations / Future Work

- **No cross-device or cross-user sync.** Data is private to one browser.
  Each family member visiting the deployed URL gets their own independent,
  empty-then-self-seeded tracker — this was a deliberate scope choice
  ("Path A") to ship something usable immediately.
- **No auth.** Anyone with the URL can use the app; there's nothing to log
  into and nothing to protect, since there's no shared data.
- **No server persistence/backups.** Clearing site data or switching
  browsers loses history.

**Path B (shared household data)** — if this becomes a requirement, the
minimal shape of the change would be:
1. Add a database (Vercel Postgres or Supabase, free tier viable)
2. Add `app/api/expenses/*` route handlers for CRUD
3. Replace `hooks/useExpenses.ts`'s localStorage calls with `fetch` calls to
   those routes, keeping the same public interface so components don't change
4. Decide on access control (shared PIN vs. per-user login) before exposing
   a write API publicly

This is additive to the current architecture, not a rewrite — the
component layer and `Expense`/`ExpenseInput` types would stay as-is.
