# Batch Transaction Processing — Implementation Plan

Full specification, architecture, and phased deliverables for this take-home.

| Doc | Use when |
|-----|----------|
| [INSTRUCTIONS.md](./INSTRUCTIONS.md) | Setup, commands, day-to-day workflow |
| [PHASES-SUMMARY.md](./PHASES-SUMMARY.md) | Quick phase checklist (0–9) |

*Source: planning session; Cursor copy may also exist at `~/.cursor/plans/batch_transfer_app_ef1b3665.plan.md`.*

## Workflow (approval-gated)

Each phase delivers **one logical unit** that runs and tests independently. **Do not start Phase N+1 until you approve Phase N.**

| Step            | Your action                                       |
| --------------- | ------------------------------------------------- |
| Implement phase | Agent implements code + tests for that phase only |
| Verify          | Run `npm test` (and `npm run dev` when UI exists) |
| Approve         | Reply e.g. "Phase 2 approved" or request fixes    |
| Continue        | Agent starts next phase                           |

---

## Requirements analysis

| Area          | What the spec asks for                                    | Implementation note                                                             |
| ------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Home          | Table of transactions + status chips + **column sorting** | Client-side sort on all columns; seed + append on batch submit                  |
| Modal stepper | 3 steps, bidirectional nav, no data loss                  | Single wizard state object lives for entire modal session                       |
| Step 1        | Name, CSV upload, approver dropdown                       | **Next enabled** when name + file + approver set — no row validation yet        |
| Step 2        | Parse, display all rows, validate + **highlight errors**  | Validation runs entering Step 2; **Step 2→3 Next blocked** until all rows valid |
| Step 3        | Name, approver, total / count / average                   | Derive stats from validated rows only                                           |
| Status UI     | Pending (yellow), Settled (green), Failed (red + tooltip) | Tooltip shows `errorMessage` on Failed rows                                     |
| Persistence   | In-memory (or file-based)                                 | Zustand store; optional `localStorage` hydrate for refresh — not required       |
| Quality       | Modular code + unit tests                                 | Pure validation/parsing modules tested heavily                                  |

**Validation UX (aligned with spec Step 2 — built in two UI phases):**

- **Step 1 → Next:** Form gate only (batch name, file selected, approver). User can proceed even if CSV rows will fail validation.
- **Phase 6 — Entering Step 2:** Parse file only → render **all** rows in table (raw values). No field highlights yet. Step 2 → 3 allowed when parse succeeded (rows on screen).
- **Phase 7 — Same Step 2 screen:** Run row validation → invalid fields **highlighted** (red cell, icon, tooltip); footer “X of Y rows valid”.
- **Step 2 → Next (after Phase 7):** Disabled until every row passes (invalid data cannot reach Step 3 / summary).
- **File-level parse failure** (wrong headers, empty file, unreadable): show error on Step 2 (banner + no rows), not a silent Step 1 block — unless file is missing (Step 1 still requires a file).

**Home `failed` status** ≠ CSV validation errors (those stay in Step 2 review table only).

**Validation sample → expected errors** (good test fixtures):

- `2025/02/21` → date format (must be `YYYY-MM-DD`)
- `00012345678901` → account pattern (`000-000000000-00`)
- `2025-02-30` → invalid calendar date
- empty holder name → required
- `invalid-date` → date format
- `-50.00` → amount must be positive
- `000-123456789-0A` → account pattern (non-digit suffix)

---

## Locked tech stack

React + TypeScript are required. Stack below reflects plan decisions from discussion.

| Package                               | Role                                                            |
| ------------------------------------- | --------------------------------------------------------------- |
| **Vite**                              | Build, dev server                                               |
| **React 18**                          | UI                                                              |
| **TypeScript**                        | Types (strict)                                                  |
| **MUI**                               | Dialog, Stepper, Table, TextField, Select, Chip, Tooltip, Theme |
| **@tanstack/react-virtual**           | Home table row virtualization (1000+ rows)                      |
| **Papa Parse**                        | CSV file → rows                                                 |
| **Zod**                               | Field validation schemas                                        |
| **Zustand**                           | Home `transactions` list (persistent in session)                |
| **Vitest** + **RTL** + **user-event** | Unit + component tests                                          |

**Not using:** Next.js, Redux, Tailwind, shadcn, **TanStack Table**, infinite scroll, MUI Data Grid Pro.

**Status logic (hirer guidance):** No predefined business rules — applicant chooses something simple and **documents it in README**. Graders care about **design**, not real banking rules.

### What is used where

| Concern                           | Library                                                    | Location                                                      |
| --------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------- |
| App entry, theme                  | MUI `ThemeProvider`                                        | `main.tsx`, `App.tsx`                                         |
| Home layout + Batch button        | MUI `Box`, `Button`                                        | `pages/HomePage.tsx`                                          |
| Home transaction list (≤100 rows) | MUI `Table` + `TableSortLabel`                             | `components/transactions/TransactionTable.tsx`                |
| Home transaction list (>100 rows) | MUI `Table` + **react-virtual**                            | `components/transactions/VirtualizedTransactionTable.tsx`     |
| Column sorting                    | Pure `sortTransactions()` + Zustand `sortBy` / `sortOrder` | `lib/transactions/sortTransactions.ts`, `useTransactionStore` |
| Status Pending/Settled/Failed     | MUI `Chip` + `Tooltip`                                     | `components/transactions/StatusChip.tsx`                      |
| Batch modal shell                 | MUI `Dialog`                                               | `components/batch-transfer/BatchTransferModal.tsx`            |
| 3-step indicator                  | MUI `Stepper`                                              | same                                                          |
| Step 1 form                       | MUI `TextField`, `Select`, file input                      | `steps/TransferDetailsStep.tsx`                               |
| Step 2 review table               | MUI `Table` + error `sx` / icons                           | `steps/ReviewRecordsStep.tsx`                                 |
| Step 3 summary                    | MUI `Typography`, layout                                   | `steps/SummaryStep.tsx`                                       |
| CSV parsing                       | Papa Parse                                                 | `lib/csv/parseBatchCsv.ts`                                    |
| Row validation                    | Zod                                                        | `lib/validation/transaction.ts`                               |
| Batch stats                       | Pure TS                                                    | `lib/batch/computeSummary.ts`                                 |
| Transaction list state            | Zustand                                                    | `store/useTransactionStore.ts`                                |
| Wizard state                      | `**useReducer` (modal scope)                               | `hooks/useBatchWizardReducer.ts`                              |
| Currency display                  | `Intl.NumberFormat`                                        | `lib/format/currency.ts`                                      |
| Approver names                    | Static array                                               | `constants/approvers.ts`                                      |
| Tests (domain)                    | Vitest                                                     | `*.test.ts` next to `lib/`                                    |
| Tests (UI)                        | Vitest + RTL                                               | `*.test.tsx` next to components                               |

---

---

## Virtualized home table (1000+ transactions)

### Scope — which table virtualizes?

| Table                       | Typical size                                   | Virtualize?               |
| --------------------------- | ---------------------------------------------- | ------------------------- |
| **Home `TransactionTable`** | Grows with every batch submit; can exceed 1000 | **Yes**                   |
| **Step 2 review table**     | One CSV per batch (usually < 100 rows)         | **No** — keep MUI `Table` |

### Why MUI `Table` alone is not enough

MUI `<Table>` renders **every row in the DOM**. At ~1000+ rows this causes slow initial render, scroll jank, and high memory — regardless of MUI styling.

**TanStack Table alone also does not virtualize** — it only manages column/row models. Virtualization is a separate layer.

### Virtualization options (with MUI elsewhere)

| Approach                                       | Dependencies                    | Works with MUI styling?    | Notes                                                                                                           |
| ---------------------------------------------- | ------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **A. `@tanstack/react-virtual` + MUI `Table`** | `react-virtual`, MUI            | Yes                        | Render only visible `<TableRow>`s in `<TableBody>`; sticky header. **Best fit if staying MUI for modal/forms.** |
| **B. TanStack Table + TanStack Virtual**       | `react-table` + `react-virtual` | Yes (you render MUI cells) | Column defs + virtual rows; more setup, justified if you want shared table abstraction.                         |
| **C. `react-virtuoso` (`TableVirtuoso`)**      | `react-virtuoso`                | Yes                        | Simple API for virtualized `<table>`; good DX.                                                                  |
| **D. MUI X Data Grid Pro**                     | `@mui/x-data-grid-pro`          | Native MUI                 | Built-in virtualization; **Pro license** — avoid for take-home unless provided.                                 |

**Recommendation:** **Option A** — MUI for Dialog/Stepper/Chip/Tooltip/Step 2 table; `**@tanstack/react-virtual` for home table body only. No need for full TanStack Table unless you want column-def sharing.

### Implementation sketch (Option A — MUI + TanStack Virtual)

```tsx
// VirtualizedTransactionTable.tsx
const parentRef = useRef<HTMLDivElement>(null);
const rowVirtualizer = useVirtualizer({
  count: transactions.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 52, // px per row
  overscan: 10,
});

// Fixed header (MUI TableHead) outside scroll body
// TableBody: only virtualizer.getVirtualItems().map → TableRow
```

- Container: `maxHeight` + `overflow: auto` on wrapper ref.
- **Sticky header:** `TableHead` outside virtualized scroll region (or `position: sticky`).
- **Row height:** fixed estimate (52px) or `measureElement` for dynamic heights (status chip only → fixed is fine).
- **Tooltip on Failed:** only ~10–20 visible rows at once — tooltips work normally.

### When to enable virtualization

| Strategy                    | Behavior                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------ |
| **Threshold (recommended)** | `transactions.length > 100` → `VirtualizedTransactionTable`, else simple MUI `Table` |
| **Always virtual**          | Simpler code path; slight overhead for small lists (usually acceptable)              |

Document choice in README: “Virtualization kicks in above 100 rows to keep DOM node count low.”

### Testing / demo with 1000 rows

- Seed helper: `generateMockTransactions(1000)` in dev or test fixture.
- Vitest: virtualizer logic optional; smoke test that 1000 ids render without timeout in RTL (or test row count via store).
- Manual: README note to run with seed flag or “Load demo data” button (optional stretch).

### Updated stack row (if virtualization required)

| Layer                     | Choice                                                             |
| ------------------------- | ------------------------------------------------------------------ |
| UI (modal, forms, Step 2) | MUI                                                                |
| Home table (large lists)  | MUI markup + `**@tanstack/react-virtual`                           |
| Home table (small lists)  | MUI `Table` (optional dual component or single virtualized always) |

### Senior README bullet

“Home transaction list uses row virtualization (`@tanstack/react-virtual`) for 1000+ rows; review step uses a standard table because batch CSV size is bounded.”

### Virtualization vs infinite scroll

| Technique                                | Problem it solves                                                | Needed for this app?                                   |
| ---------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------ |
| **Row virtualization** (`react-virtual`) | DOM has too many nodes; scroll jank                              | **Yes** — when displaying 1000+ rows already in memory |
| **Infinite scroll**                      | Dataset too large to fetch/hold at once; load next page from API | **No** (unless backend added later)                    |

**MUI + `@tanstack/react-virtual` is sufficient for 1000+ display** when all transactions live in Zustand (in-memory per spec). Virtualizer renders ~15–20 visible rows; all 1000 items can stay in the JS array without DOM cost.

**Infinite scroll is not required** because:

- Spec uses in-memory persistence, not paginated API.
- ~1000 `Transaction` objects in memory is small (well under typical browser limits).
- Batches add rows to the store on Submit; no “load more from server” flow.

**When you would add infinite scroll later:** backend with cursor/offset pagination, or 50k+ rows where holding full list client-side is impractical. Pattern: virtualizer `onScroll` near end → `fetchNextPage()` → append to store (TanStack Query + virtualizer is common). Document as future work in README.

**Optional UX (not infinite scroll):** client-side pagination (“Page 1 of 40”) with virtualizer — rarely needed if virtualization works; can simplify testing but not required.

---

## Architecture

```mermaid
flowchart TB
  subgraph home [HomePage]
    Table[TransactionTable]
    Btn[BatchTransferButton]
  end

  subgraph modal [BatchTransferModal]
    S1[Step1_TransferDetails]
    S2[Step2_ReviewRecords]
    S3[Step3_Summary]
    S1 --> S2 --> S3
    S2 -.->|Back| S1
    S3 -.->|Back| S2
  end

  subgraph core [Pure modules - unit tested]
    Parse[parseBatchCsv]
    Validate[validateTransactionRow]
    Stats[computeBatchSummary]
  end

  Store[(Zustand transactionStore)]

  Btn --> modal
  S1 -->|file| Parse --> Validate
  S2 --> Validate
  S3 --> Stats
  S3 -->|submit| Store
  Store --> Table
```

### Data model

```typescript
type TransactionStatus = "pending" | "settled" | "failed";

interface Transaction {
  id: string;
  transactionDate: string; // ISO date string
  accountNumber: string;
  accountHolderName: string;
  amount: number;
  status: TransactionStatus;
  errorMessage?: string; // required when status === 'failed'
  batchTransferName?: string; // optional metadata from batch
}

interface ParsedCsvRow {
  rowIndex: number;
  raw: Record<string, string>;
}

interface ValidatedRow {
  rowIndex: number;
  data: Omit<Transaction, "id" | "status" | "errorMessage">;
  errors: FieldErrors; // empty object === valid
}
```

### Validation rules (implement as Zod + `isValidCalendarDate` helper)

- **Transaction Date:** `/^\d{4}-\d{2}-\d{2}$/` and real calendar date (rejects `2025-02-30`)
- **Account Number:** `/^000-\d{9}-\d{2}$/`
- **Account Holder Name:** trimmed, non-empty
- **Amount:** positive number, up to 2 decimal places (parse string safely)

Keep validators in `[src/lib/validation/transaction.ts](src/lib/validation/transaction.ts)` — no React imports — so Vitest can cover the validation CSV sample exhaustively.

### Wizard state (modal-scoped)

Held in component state or a Zustand `wizard` slice cleared on modal close:

```typescript
interface BatchWizardState {
  step: 1 | 2 | 3;
  batchTransferName: string;
  approver: string;
  file: File | null;
  fileName: string;
  parsedRows: ParsedCsvRow[];
  validatedRows: ValidatedRow[];
}
```

- **Step 1 → 2 (Phase 6):** Require name, file, approver; parse CSV → store `parsedRows` (no row validation yet)
- **Step 2 (Phase 7):** `validateAllRows(parsedRows)` → store `validatedRows`; row errors do not block entering Step 2, only Step 2 → 3
- **Step 2 → 3:** `validatedRows.every(row => isValid)` else disable Next
- **Back:** Only changes `step`; does not clear form fields
- **Submit (Step 3):** Map valid rows → new `Transaction`s with `status: 'pending'`, push to store, close modal, reset wizard

### Two tables — do not confuse them

|                    | **Home table** (`TransactionTable`)                   | **Review table** (Step 2 in modal)                            |
| ------------------ | ----------------------------------------------------- | ------------------------------------------------------------- |
| **Where**          | Main page, always visible                             | Inside Batch Transfer dialog only                             |
| **Purpose**        | Show saved transfers and their **processing** outcome | Preview CSV rows and **format** validation before submit      |
| **Columns**        | Date, Account, Holder, Amount, **Status**             | Same data columns + validation UI (no Pending/Settled/Failed) |
| **Row states**     | `pending` / `settled` / `failed` chips                | Per-cell valid (normal) vs invalid (red + error tooltip)      |
| **When populated** | On app load (seed) + after Step 3 Submit              | After Step 1 Next (parse + validate CSV)                      |

**Only the home table has Pending / Settled / Failed.** The review table never uses those labels — invalid CSV data is shown as field errors, not as a Failed transaction.

### When is a transaction `pending`?

`pending` = transfer has been **accepted into the system** but not yet **completed** (not settled, not failed).

| Scenario                                                                   | Status                                                                | Where shown       |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------- |
| User completes batch wizard and clicks **Submit** on Step 3                | `**pending` (each new row)                                            | Home table        |
| Demo seed data on first load                                               | Can include `pending`, `settled`, `failed` examples                   | Home table        |
| CSV row fails validation in Step 2                                         | **No transaction created** — row stays in review table with red cells | Review table only |
| Bank/processor later completes transfer (out of scope unless you simulate) | Would become `settled`                                                | Home table        |
| Bank/processor rejects transfer (operational error)                        | Would become `failed` + `errorMessage` tooltip                        | Home table        |

**Important:** Uploading a CSV does **not** create pending rows. Rows are added to the home table **only on Submit** (Step 3). Until then, data exists only in wizard state.

### Status logic — chosen approach (hirer: design over business rules)

**What graders care about:** clear model, UI matches states, README explains your choice — not realistic payment rails.

**Chosen behavior (simple, demo-complete):**

| Source                                                            | Status                                                                                                    | Notes                                                                             |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **Seed data**                                                     | Mix of `pending`, `settled`, `failed`                                                                     | Failed rows include `errorMessage` for tooltip demo                               |
| **Batch Submit (Step 3)**                                         | All new rows → `pending`                                                                                  | Only after successful wizard                                                      |
| **Optional demo (Phase 9 or 8):** `simulateProcessing()` in store | After submit, `setTimeout` 2s: each new pending → `settled` if amount < 10_000 else `failed` with message | **Documented fake rule** in README; easy to test; shows lifecycle without backend |

**Not building:** real async polling, webhooks, infinite retry, or complex state machines.

**README template:** “Status transitions are mocked: submit creates `pending`; `simulateProcessing` applies a demo rule (amount ≥ 10k fails). Production would use server-driven updates.”

```mermaid
sequenceDiagram
  participant User
  participant ReviewTable as Step2_ReviewTable
  participant HomeTable as Home_TransactionTable

  User->>ReviewTable: Upload CSV, Next
  Note over ReviewTable: Shows valid/invalid cells only
  User->>ReviewTable: Fix CSV until all valid, Next
  User->>HomeTable: Step 3 Submit
  Note over HomeTable: New rows status=pending
```

### Home table statuses (seed + runtime)

- **Seed data:** Mix of Pending / Settled / Failed (Failed rows include `errorMessage` for tooltip demo)
- **New batch rows:** Start as **Pending** on Submit (spec does not require async settlement; README can note Failed is for processing errors, not CSV validation)

### Status colors (MUI)

| Status  | MUI approach                                                            |
| ------- | ----------------------------------------------------------------------- |
| Pending | `Chip` with `color="warning"` (yellow)                                  |
| Settled | `Chip` with `color="success"` (green)                                   |
| Failed  | `Chip` with `color="error"` wrapped in `Tooltip` showing `errorMessage` |

---

## Project structure

```
src/
  main.tsx
  App.tsx
  pages/
    HomePage.tsx
  components/
    transactions/
      TransactionTable.tsx
      StatusChip.tsx
    batch-transfer/
      BatchTransferModal.tsx
      steps/
        TransferDetailsStep.tsx
        ReviewRecordsStep.tsx
        SummaryStep.tsx
      WizardActions.tsx          # Back / Next / Submit
  lib/
    csv/parseBatchCsv.ts
    validation/transaction.ts
    batch/computeSummary.ts
  store/
    useTransactionStore.ts
  constants/
    approvers.ts                 # static list of ~8–10 names
  types/
    transaction.ts
  test/
    validation.test.ts
    parseBatchCsv.test.ts
    computeSummary.test.ts
    BatchTransferModal.test.tsx  # happy path + back nav
```

---

## Phased implementation (testable units, approval-gated)

**Order (updated):** Home UI (mock) → store → modal shell → Step 1 → **CSV parse (5)** → **display rows (6)** → **validate rows (7)** → **summary + submit (8)** → virtualize + README (9).

| Rationale | Detail |
|-----------|--------|
| UI first | Home + modal visible early without CSV libraries |
| Store before modal | Home table uses real state before batch flow |
| Parse before display | Step 2 table needs `parsedRows` from `parseBatchCsv` |
| Display before validate | User sees uploaded data first; validation UX is a separate increment |
| Phase 7 adds the gate | Step 2 → 3 blocked only after field validation ships |
| Summary with submit | `computeBatchSummary` ships with Step 3 UI — stats and submit use validated rows |

```mermaid
flowchart LR
  P0[Phase0_Scaffold] --> P1[Phase1_HomeUI_Mock]
  P1 --> P2[Phase2_Store]
  P2 --> P3[Phase3_ModalShell]
  P3 --> P4[Phase4_Step1]
  P4 --> P5[Phase5_CsvParse]
  P5 --> P6[Phase6_DisplayRows]
  P6 --> P7[Phase7_Validation]
  P7 --> P8[Phase8_Summary_Submit]
  P8 --> P9[Phase9_Virtualize_README]
```

```mermaid
sequenceDiagram
  participant S1 as Step1_Upload
  participant Parse as parseBatchCsv
  participant S2 as Step2_ReviewTable
  participant Val as validateAllRows

  S1->>Parse: Phase6 on Next
  Parse->>S2: parsedRows render all rows
  Note over S2: Phase6 no red cells
  S2->>Val: Phase7 validate
  Val->>S2: highlights plus X of Y valid
  Note over S2: Phase7 block Next until all valid
```

---

### Phase 0 — Scaffold and test harness

**Logical unit:** Project runs; test runner works; **Node version is pinned and enforced**.

**Deliverables**

- Vite + React + TypeScript in workspace root
- Vitest + jsdom configured in `vite.config.ts`
- Minimal `App.tsx` placeholder (e.g. app title)
- Scripts: `dev`, `test`, `build`
- **Node version enforcement (all in Phase 0):**
  - `package.json` → `"engines": { "node": ">=20.0.0 <21" }` (Vite 6+ expects modern Node; use **20 LTS**)
  - `.nvmrc` → `20` (auto-switch for `nvm`, `fnm`, `nvm-windows`)
  - `.npmrc` → `engine-strict=true` (npm **fails** `install` if Node mismatch)
  - `scripts/check-node.js` + `"preinstall": "node scripts/check-node.js"` — clear error message with required vs actual version (works even if `.npmrc` ignored)
  - `README.md` (minimal in Phase 0, expanded Phase 9) — “Requires Node 24.x; use `nvm use`”

**Optional (document only, not required):** Volta in `package.json` (`"volta": { "node": "20.11.1" }`) if reviewer uses Volta.

**Dependencies (phase 0 only):** `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`

**Tests**

- `src/App.test.tsx` — renders app title / root element
- `scripts/check-node.test.ts` (optional) — or manual: run `preinstall` with mocked version

**How to verify**

```bash
nvm use          # reads .nvmrc → Node 20
node -v          # v20.x
npm install      # fails on Node 18 if engine-strict + engines set
npm test         # passes
npm run dev      # app loads in browser
```

**Approval checkpoint:** Phase 0 approved → Phase 1 (add MUI).

---

### Node version enforcement (reference)

| Mechanism                           | What it does                               | Who it helps                |
| ----------------------------------- | ------------------------------------------ | --------------------------- |
| **`engines` in `package.json`**     | Declares required Node range               | npm/yarn/pnpm warn or error |
| **`.npmrc` → `engine-strict=true`** | npm **blocks** install on mismatch         | npm users                   |
| **`.nvmrc` / `.node-version`**      | Auto-select version (`nvm use`, `fnm use`) | Devs using version managers |
| **`preinstall` script**             | Custom message before install              | Everyone; most explicit     |
| **README**                          | Human-readable requirement                 | Reviewers, CI docs          |

**Recommended combo for this repo:** `engines` + `.nvmrc` + `engine-strict` + `preinstall` check — belt and suspenders, zero runtime deps.

**Not in scope:** Docker/devcontainer (fine as stretch); `.tool-versions` for asdf unless you use asdf personally.

---

### Phase 1 — Home page UI (mock data)

**Logical unit:** Full home screen in the browser using **static mock transactions** — no Zustand, no CSV lib yet.

**Deliverables**

- `src/types/transaction.ts` — minimal types for UI (`Transaction`, `TransactionStatus`)
- `src/data/mockSeedTransactions.ts` — 3–5 rows: pending, settled, failed (`errorMessage` on failed)
- MUI `ThemeProvider` in `App.tsx` → `HomePage`
- `src/pages/HomePage.tsx` — title, **Batch Transfer** button (no-op / `onClick` stub)
- `src/components/transactions/StatusChip.tsx` — Chip + Tooltip on failed
- `src/components/transactions/TransactionTable.tsx` — props: `transactions`, `sortBy`, `sortOrder`, `onSort`
- `src/lib/transactions/sortTransactions.ts` — pure sort (used with mock array + local `useState` in `HomePage`)
- `src/lib/format/currency.ts`
- Sort UX: click header → asc → desc → new column asc (`TableSortLabel`)

**Sortable columns:** transactionDate, accountNumber, accountHolderName, amount, status (enum order: failed &lt; pending &lt; settled).

**Dependencies:** `@mui/material`, `@emotion/react`, `@emotion/styled`

**Tests**

- `sortTransactions.test.ts` — comparators
- `StatusChip.test.tsx` — three statuses + failed tooltip
- `TransactionTable.test.tsx` — renders mock rows; sort click reorders
- `HomePage.test.tsx` — heading + Batch Transfer button

**How to verify**

```bash
npm test
npm run dev   # home table with mock seed; sort columns; status chips
```

**Approval checkpoint:** Phase 1 approved → Phase 2 (store).

---

### Phase 2 — Transaction store + wire home

**Logical unit:** Replace mock data with Zustand; home table reads from store.

**Deliverables**

- `src/store/useTransactionStore.ts` — `transactions`, `addTransactions`, `seedTransactions`
- `src/data/seedTransactions.ts` — 3–5 rows: pending, settled, failed (`errorMessage` on failed)
- `HomePage` / `TransactionTable` — consume store; `sortBy`, `sortOrder`, `setSort` in store
- Remove `mockSeedTransactions` as source of truth

**Dependencies:** `zustand`

**Tests**

- `useTransactionStore.test.ts`
- Update `TransactionTable` / `HomePage` tests for store

**How to verify**

```bash
npm test -- src/store
npm run dev
```

**Approval checkpoint:** Phase 2 approved → Phase 3.

---

### Phase 3 — Batch modal shell

**Logical unit:** Modal opens from home; stepper and wizard state work; Steps 2–3 are **placeholders** (no CSV parse).

**Deliverables**

- `src/hooks/useBatchWizardReducer.ts` + `BatchWizardState`
- `src/components/batch-transfer/BatchTransferModal.tsx` — MUI `Dialog`, `Stepper`
- `src/components/batch-transfer/WizardActions.tsx` — Cancel, Back, Next
- Placeholder steps: `ReviewRecordsStepPlaceholder`, `SummaryStepPlaceholder`
- Wire **Batch Transfer** on `HomePage` → `open` modal

**Not in this phase:** `TransferDetailsStep`, Papa Parse, Zod.

**Dependencies:** MUI (already from Phase 1)

**Tests**

- `useBatchWizardReducer.test.ts`
- Modal opens/closes; step navigation 1 → 2 → 3 placeholders

**How to verify**

```bash
npm test
npm run dev   # open modal, click through placeholder steps
```

**Approval checkpoint:** Phase 3 approved → Phase 4.

---

### Phase 4 — Modal Step 1 (transfer details)

**Logical unit:** Step 1 form complete; Next validates **form only** (name, file, approver). Advancing to Step 2 shows **placeholder or static stub** — not real CSV parse.

**Deliverables**

- `src/constants/approvers.ts`
- `src/components/batch-transfer/steps/TransferDetailsStep.tsx`
- Step 1 guards on `WizardActions`
- Replace Step 2 placeholder with empty state or “upload complete” stub until Phase 6

**Not in this phase:** `parseBatchCsv` (Phase 5–6); `validateAllRows` (Phase 7).

**Tests**

- Step 1 blocks Next without name/file/approver
- Step 1 Next **allowed** with any file attached (no row validation yet)

**How to verify**

```bash
npm test
npm run dev   # fill Step 1, advance to stub Step 2
```

**Approval checkpoint:** Phase 4 approved → Phase 5 (CSV parsing).

---

### Phase 5 — CSV parsing

**Logical unit:** Parse uploaded CSV into normalized rows — **pure `lib/csv/`**, no validation or UI.

**Deliverables**

- `src/lib/csv/parseBatchCsv.ts` — `parseBatchCsv(file)`, `parseBatchCsvText(text)`
- `src/lib/csv/normalizeCsvHeaders.ts` — case-insensitive headers → canonical columns
- `src/types/batchDomain.ts` — `ParsedCsvRow`, `ParseBatchCsvResult`, header constants
- `src/test/fixtures/validCsv.ts`

**Dependencies:** `papaparse`, `@types/papaparse`

**Tests**

- `parseBatchCsv.test.ts` — valid file, missing headers, empty file, header casing

**How to verify**

```bash
npm test -- src/lib/csv
```

**Approval checkpoint:** Phase 5 approved → Phase 6 (display).

---

### Phase 6 — Display parsed data (Step 2)

**Logical unit:** Wire **parse only** into the wizard. Step 2 shows every parsed row; user can confirm upload before validation exists.

**Deliverables**

- `src/components/batch-transfer/steps/ReviewRecordsStep.tsx` (replaces placeholder)
- Wizard state: `parsedRows`, `parseError` (e.g. `SET_PARSED_ROWS`, `SET_PARSE_ERROR`)
- **On Step 1 → 2:** `parseBatchCsv(file)` → dispatch rows or file error
- MUI table: Date, Account, Holder, Amount columns from `parsedRows[].raw`
- File-level error banner when `parseError` is set (no table)
- **Step 2 → 3:** Next **enabled** when parse succeeded and rows are shown (not gated on validity)

**Not in this phase:** `validateAllRows`, red cell highlights, “X of Y valid”, blocking Next for invalid rows

**Tests**

- Modal: Step 1 Next → Step 2 lists rows from valid CSV
- Modal: bad headers / empty file → banner on Step 2, no row table
- Step 2 → 3 works with invalid row data (proves validation not wired yet)

**How to verify**

```bash
npm test
npm run dev   # upload CSV, see rows, advance to Step 3 without fixing errors
```

**Approval checkpoint:** Phase 6 approved → Phase 7.

---

### Phase 7 — Row validation (lib + Step 2 UX)

**Logical unit:** Add field validation **after** parsed data is already displayed. Lib can be built ahead of time; this phase wires it into Step 2 and adds the Step 2 → 3 gate.

**Deliverables (lib — may already exist from earlier work)**

- `src/lib/validation/transaction.ts` — Zod schema, `validateRow`
- `src/lib/validation/validateAllRows.ts`
- `src/lib/validation/isValidCalendarDate.ts`
- `src/test/fixtures/validationSampleCsv.ts`

**Deliverables (UI)**

- On Step 1 → 2 (or on entering Step 2): run `validateAllRows(parsedRows)` → store `validatedRows`
- Per-cell error highlight + tooltip from `errors[field]`
- Footer: “X of Y rows valid”
- **Step 2 → 3:** Next disabled when `!validatedRows.every(r => r.isValid)`

**Tests**

- `npm test -- src/lib/validation`
- Validation sample CSV: Step 2 shows errors; Next disabled until valid CSV

**How to verify**

```bash
npm test -- src/lib/validation
npm test
npm run dev
```

**Approval checkpoint:** Phase 7 approved → Phase 8.

---

### Phase 8 — Batch summary + Step 3 + submit

**Logical unit:** Domain summary stats **and** Step 3 UI **and** submit flow — one phase because summary and submit share the same validated row set.

**Deliverables**

- `src/lib/batch/computeSummary.ts` — total, count, average from valid rows
- `src/components/batch-transfer/steps/SummaryStep.tsx` (replaces placeholder)
- Display batch name, approver, summary stats
- Submit → map valid rows to `Transaction`s with `status: 'pending'` → `addTransactions`, close modal, `RESET` wizard

**Tests**

- `computeSummary.test.ts`
- `SummaryStep.test.tsx`, `batchTransfer.integration.test.tsx` (happy path)

**How to verify**

```bash
npm test -- src/lib/batch
npm test
npm run dev   # full happy path
```

**Approval checkpoint:** Phase 8 approved → Phase 9.

---

### Phase 9 — Virtualized home table + README polish

**Logical unit:** 1000+ row performance; submission-ready docs.

**Deliverables**

- `VirtualizedTransactionTable.tsx`, threshold > 100 rows
- `generateMockTransactions.ts`, optional demo button
- Full `README.md`, manual QA checklist, empty states, `aria-label` on file input

**Dependencies:** `@tanstack/react-virtual`

**Tests**

- Virtualized table smoke; full `npm test`

**How to verify**

```bash
npm test
npm run dev
```

**Approval checkpoint:** Project complete.

---

## Phase summary table

| Phase | Unit              | Test command                      | UI check                   |
| ----- | ----------------- | --------------------------------- | -------------------------- |
| 0     | Scaffold          | `npm test`                        | `npm run dev`              |
| 1     | Home UI (mock)    | `npm test`                        | table + sort + chips       |
| 2     | Store + wire home | `npm test -- src/store`           | store-driven table         |
| 3     | Modal shell       | `npm test`                        | open modal, placeholders   |
| 4     | Step 1 form       | `npm test`                        | upload form, stub Step 2   |
| 5     | CSV parsing       | `npm test -- src/lib/csv`         | —                          |
| 6     | Display parsed rows | `npm test`                      | upload → table on Step 2   |
| 7     | Row validation    | `npm test -- src/lib/validation` + `npm test` | validation CSV |
| 8     | Summary + submit  | `npm test -- src/lib/batch` + `npm test` | happy path          |
| 9     | Virtualize + README | `npm test`                      | scroll + checklist         |

**Estimated total:** ~9–11 hours across all phases.

---

## Key code patterns

1. **Pure domain layer** — CSV + validation + summary have zero UI imports; easy to test and reason about.
2. **Explicit wizard contract** — One `BatchWizardState` type; step components receive `state` + `onChange` callbacks (controlled steps), not scattered `useState`.
3. **Field-level errors in Step 2** — Map `errors` to cell styling; don’t only show a single banner.
4. **Strict TypeScript** — `satisfies`, discriminated unions for status; no `any` from Papa Parse (type the parse result).
5. **Pragmatic MUI theming** — `createTheme` with palette tweaks if you want brand separation; optional, not required day one.

---

## Testing matrix (minimum bar for “appropriate unit tests”)

| Module                   | Cases                                                                  |
| ------------------------ | ---------------------------------------------------------------------- |
| `validateTransactionRow` | All rows in validation sample; boundary dates; amount `0`, `-1`, `abc` |
| `parseBatchCsv`          | Valid 2-row sample; missing header; empty file                         |
| `computeBatchSummary`    | Empty, one row, rounding average                                       |
| `BatchTransferModal`     | Happy path submit; invalid CSV blocks Next; back preserves name        |

---

## Out of scope (unless you want stretch goals)

- Backend API / real file persistence on disk
- Auth, pagination, filtering (sorting is in scope on home table)
- Drag-and-drop file upload (nice-to-have; click-to-upload is enough)
- Complex payment state machines — use simple `simulateProcessing` mock instead

---

---

## Decision summary

- **UI:** MUI (Dialog, Stepper, forms, Step 2 table, Chips)
- **Home 1000+ rows:** MUI + `@tanstack/react-virtual` (no infinite scroll)
- **Wizard state:** `useReducer` in modal; **transactions:** Zustand
- **Step 2 gate:** Block until all rows valid
- **New transactions:** `pending` on Submit; optional mock `simulateProcessing` (documented fake rule)
- **Execution:** 10 phases (0–9); **Step 2 split:** parse (5) → display (6) → validate (7) → summary+submit (8)
- **State split:** Zustand for home transactions only; `useReducer` inside modal for wizard (see below)

---

## Deep dive: state management (Zustand vs Context + reducer)

### Two separate state domains

| Domain           | Lifetime                           | Who reads it                         | Complexity                                       |
| ---------------- | ---------------------------------- | ------------------------------------ | ------------------------------------------------ |
| **Transactions** | App session (survives modal close) | `HomePage` / `TransactionTable`      | Low: list + `addTransactions`                    |
| **Wizard**       | Only while modal is open           | `BatchTransferModal` + step children | Medium: step, form fields, parsed/validated rows |

These should **not** share one global store — wizard state iwould cause unnecessary home-page re-renders if lifted globally.

### Comparison for this project

| Criterion            | Zustand                                                  | Context + `useReducer`                                                            |
| -------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Boilerplate          | Small store file, no Provider                            | Provider + context + action types + reducer                                       |
| Re-renders           | Fine-grained selectors (`useStore(s => s.transactions)`) | All context consumers re-render on any dispatch unless split contexts / `useMemo` |
| Testing              | Call `getState()` / store actions outside React          | Must wrap in Provider or export reducer pure                                      |
| Learning curve       | New API (small)                                          | Familiar React primitives                                                         |
| Fit for wizard       | Easy to misuse as global state                           | Natural fit when scoped to modal subtree                                          |
| Fit for transactions | Excellent                                                | Works, more ceremony for same result                                              |

### Recommended split (updated)

```mermaid
flowchart LR
  subgraph global [App-wide]
    ZS[Zustand useTransactionStore]
    Home[HomePage]
    Home --> ZS
  end

  subgraph modalScope [Modal subtree only]
    Reducer[useBatchWizardReducer]
    Modal[BatchTransferModal]
    Steps[Step components]
    Modal --> Reducer --> Steps
  end

  Modal -->|submit| ZS
```

1. **Zustand** — `useTransactionStore`: `transactions`, `addTransactions`, initial seed. Only the home table subscribes.
2. `**useReducer` in `BatchTransferModal`** — wizard state + actions (`SET_STEP`, `SET_FIELD`, `SET_FILE`, `SET_VALIDATED_ROWS`, `RESET`). Pass `state` + `dispatch` to steps (or wrap in a small React Context **only inside the modal if prop drilling gets deep — still modal-scoped, not app-wide).

**Why not Zustand for both?** You can, but wizard in Zustand requires careful `reset()` on close and invites accidental reads from the home page. `useReducer` co-located with the modal makes “state dies when dialog closes” obvious to reviewers.

**Why not Context + reducer for both?** Fine for a take-home, but Zustand is ~15 lines for transactions and avoids wrapping the whole app in a Provider for a single list.

### Wizard reducer shape (sketch)

```typescript
type WizardAction =
  | { type: "SET_STEP"; step: 1 | 2 | 3 }
  | { type: "SET_BATCH_NAME"; value: string }
  | { type: "SET_APPROVER"; value: string }
  | { type: "SET_VALIDATED_ROWS"; rows: ValidatedRow[]; fileName: string }
  | { type: "RESET" };

// Step 1 → 2 transition (in handler, not reducer): parse file → validate all rows → dispatch SET_VALIDATED_ROWS + SET_STEP
```

---

## Deep dive: CSV parse and validate

### Pipeline (three stages)

```mermaid
flowchart LR
  File[File from input] --> Papa[Papa Parse]
  Papa --> Normalize[Normalize headers and rows]
  Normalize --> RowValidate[validateTransactionRow per row]
  RowValidate --> UI[Step 2 table]
```

### Stage 1 — Parse (`parseBatchCsv`)

- Use **Papa Parse** `parse(file, { header: true, skipEmptyLines: true, transformHeader: trim })`.
- **Expected headers** (case-insensitive): `Transaction Date`, `Account Number`, `Account Holder Name`, `Amount`.
- **File-level errors** (block Step 1 → 2): missing file, empty parse result, wrong/missing headers, Papa errors.
- Output: `ParsedCsvRow[]` with `rowIndex` (1-based for user-facing “Row 3”) and `raw` string fields.

```typescript
// parseBatchCsv returns
{ rows: ParsedCsvRow[]; fileError?: string }
```

### Stage 2 — Validate (`validateTransactionRow`)

Pure function + **Zod** schemas per field (or one object schema). Returns `FieldErrors` partial record:

```typescript
type FieldErrors = Partial<{
  transactionDate: string;
  accountNumber: string;
  accountHolderName: string;
  amount: string;
}>;
```

| Field               | Rules                                        | Example error message                       |
| ------------------- | -------------------------------------------- | ------------------------------------------- |
| `transactionDate`   | Regex `YYYY-MM-DD` + `isValidCalendarDate()` | "Must be a valid date in YYYY-MM-DD format" |
| `accountNumber`     | `/^000-\d{9}-\d{2}$/`                        | "Must match format 000-000000000-00"        |
| `accountHolderName` | `trim().length > 0`                          | "Account holder name is required"           |
| `amount`            | Parse float; `> 0`; max 2 decimal places     | "Must be a positive number"                 |

**Amount parsing:** accept `"100.00"` / `"250.5"`; reject `"abc"`, `"-50.00"`, `"0"`.

**Calendar check:** after regex, construct `new Date(y, m-1, d)` and verify components match (catches `2025-02-30`).

```typescript
function validateAllRows(parsed: ParsedCsvRow[]): ValidatedRow[] {
  return parsed.map((row) => {
    const errors = validateTransactionRow({
      transactionDate: row.raw["Transaction Date"] ?? "",
      accountNumber: row.raw["Account Number"] ?? "",
      accountHolderName: row.raw["Account Holder Name"] ?? "",
      amount: row.raw["Amount"] ?? "",
    });
    return {
      rowIndex: row.rowIndex,
      raw: row.raw,
      errors,
      isValid: Object.keys(errors).length === 0,
    };
  });
}
```

### When parsing/validation runs

| Transition                   | What runs                                 | Blocks navigation?                                                                                                                        |
| ---------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Step 1 → 2 (Phase 6)**     | `parseBatchCsv` only                      | Step 1: only if missing name/file/approver. File-level parse error → Step 2 banner (no table). |
| **Step 2 display (Phase 6)** | Show `parsedRows`                         | All rows, no validation styling. Step 2 → 3 allowed if parse OK.                              |
| **Step 2 validate (Phase 7)**| `validateAllRows(parsedRows)`             | Highlights + footer. **Row errors do not block entering Step 2.**                             |
| **Step 2 → 3 (Phase 7)**     | Summary reads `validatedRows`             | **Yes** — Next disabled until `every(row.isValid)`                                            |
| **Back to Step 1, new file** | Re-parse on next Step 1 → 2; re-validate in Phase 7 | —                                                                                  |

Step 2 table is **read-only** (no inline edit); user fixes CSV externally and re-uploads from Step 1.

### Gate to Step 3

```typescript
const allValid = validatedRows.every((r) => r.isValid);
// Next on step 2 disabled when !allValid
```

### Stage 3 — Summary stats (`computeBatchSummary`)

Only runs on Step 3 from `validatedRows` where `isValid` (at that point, all rows). Sum amounts as numbers, `count = rows.length`, `average = total / count`.

---

## Deep dive: tables, status, and highlighting

There are **two different tables** with different visual rules.

### Home table sorting

- **Scope:** Home `TransactionTable` / `VirtualizedTransactionTable` only (not Step 2 review).
- **Flow:** Zustand holds `sortBy` + `sortOrder` → `sortTransactions(transactions, …)` → render (virtualizer receives sorted array).
- **UI:** MUI `TableSortLabel` on each `TableCell` header; `active` + `direction` bound to store.
- **Tests:** Pure `sortTransactions.test.ts` + RTL click header in Phase 3; virtualized + sort smoke in Phase 9.

### Table A — Home page (`TransactionTable`)

**Data source:** `useTransactionStore` → derived sorted list

**Status column only** uses color + tooltip (not per-cell validation):

| `status`  | Component                | Visual                                               |
| --------- | ------------------------ | ---------------------------------------------------- |
| `pending` | `StatusChip`             | MUI Chip `color="warning"`                           |
| `settled` | `StatusChip`             | Chip `color="success"`                               |
| `failed`  | `StatusChip` + `Tooltip` | Chip `color="error"`; tooltip `title={errorMessage}` |

Row background: default (no red row highlight) — Failed is communicated via the chip + tooltip per spec.

### Table B — Step 2 review (`ReviewRecordsStep`)

**Data source:** wizard `validatedRows` (local reducer state)

**Per-cell validation highlighting:**

```typescript
function cellSx(hasError: boolean) {
  return hasError
    ? { bgcolor: "error.light", color: "error.contrastText" }
    : undefined;
}
```

| Level            | Rule                    | UI                                                                                                           |
| ---------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Cell**         | `errors[field]` present | Light red background (`TableCell sx={cellSx(...)}`); optional `ErrorOutline` icon in cell                    |
| **Cell tooltip** | Hover icon or cell      | MUI `Tooltip` with field error message                                                                       |
| **Row**          | any field invalid       | Optional subtle row tint (`TableRow sx={{ opacity: row.isValid ? 1 : 0.95 }}`) — secondary to cell highlight |
| **Footer**       | aggregate               | Text: "3 of 5 rows valid" + **Next disabled** until `allValid`                                               |

**Valid row cells:** normal styling (no green flood — spec only mandates error UX in review; checkmarks optional in icon column).

Example row render logic:

```tsx
<TableCell sx={cellSx(!!errors.transactionDate)}>
  {raw["Transaction Date"]}
  {errors.transactionDate && (
    <Tooltip title={errors.transactionDate}>
      <ErrorOutlineIcon fontSize="small" />
    </Tooltip>
  )}
</TableCell>
```

### State flow diagram (tables)

```mermaid
flowchart TB
  subgraph homeTable [Home TransactionTable]
    ZS2[Zustand transactions]
    SC[StatusChip pending/settled/failed]
    ZS2 --> homeTable
    homeTable --> SC
  end

  subgraph reviewTable [Step 2 ReviewRecordsStep]
    VR[validatedRows from useReducer]
    CH[Per-cell error highlight]
    VR --> reviewTable --> CH
  end

  Submit[Step 3 Submit] --> ZS2
```

### Accessibility

- Failed home status: `Tooltip` on focus/hover, `aria-describedby` on chip when possible.
- Review errors: don't rely on color alone — include icon + text in tooltip; `aria-invalid` on cells with errors.
