# Batch Transaction Processing — Phases (Simplified)

Short overview of each implementation phase.

- **Setup & commands:** [INSTRUCTIONS.md](./INSTRUCTIONS.md)
- **Full spec & architecture:** [IMPLEMENTATION-PLAN.md](./IMPLEMENTATION-PLAN.md)

**Stack:** React + TypeScript, Vite, MUI, Zod, Papa Parse, Zustand, `@tanstack/react-virtual`, Vitest + RTL.

**Workflow:** Complete one phase → run its tests → approve → start the next phase.

**Build order:** Home UI → store → modal (Step 1) → **parse CSV** → **display rows** → **validate rows** → summary + submit → virtualize.

**Step 2 rollout:** First show parsed data as-is → then add field validation and the Step 2→3 gate.

---

## Phase 0 — Scaffold ✅

Project runs locally; Node 24 pin; Vitest smoke test.

**Verify:** `npm test` · `npm run dev`

---

## Phase 1 — Home page UI (mock data) ✅

MUI theme, transaction table, status chips, sorting. **Static mock seed** (no Zustand). Batch Transfer button (no-op).

**Verify:** `npm test` · `npm run dev`

---

## Phase 2 — Transaction store + wire home ✅

Zustand store, seed data, home table reads from store; sort state in store.

**Verify:** `npm test -- src/store` · `npm run dev`

---

## Phase 3 — Batch modal shell ✅

Dialog, stepper, wizard reducer, placeholder Step 2/3. Wire Batch Transfer button from home.

**Verify:** `npm test` · `npm run dev` (open modal, navigate steps)

---

## Phase 4 — Modal Step 1 ✅

Transfer details form (name, file, approver). Step 1 → Next checks form only (no CSV parse yet).

**Verify:** `npm test` · `npm run dev`

---

## Phase 5 — CSV parsing

Papa Parse: file → rows, header normalization, file-level errors. Pure `src/lib/csv/`. **Not wired to the modal yet** (Phase 6).

**Deliverables:** `parseBatchCsv`, `parseBatchCsvText`, fixtures

**Verify:** `npm test -- src/lib/csv`

---

## Phase 6 — Display parsed data (Step 2)

Wire **parse only** on Step 1 → 2. Review table shows **all parsed rows** (raw cell values). No field validation yet.

**Deliverables:** `ReviewRecordsStep`, wizard state for `parsedRows` / `parseError`, replace Step 2 stub

**Not in this phase:** `validateAllRows`, red cells, “X of Y valid”, Step 2→3 validity gate

**Verify:** `npm test` · `npm run dev` (upload CSV → see rows in table)

---

## Phase 7 — Row validation (lib + Step 2 UX)

Add validation **after** parsed data is visible. Pure `lib/validation/` (✅ already implemented) + Step 2 updates.

**Deliverables:** Run `validateAllRows` on Step 1→2 (or on enter Step 2); error highlights; footer “X of Y rows valid”; **block Step 2→3** until all rows valid

**Verify:** `npm test -- src/lib/validation` · `npm test` · validation sample CSV in browser

---

## Phase 8 — Batch summary + Step 3 + submit

`computeBatchSummary` + `SummaryStep` + Submit → pending rows on home.

**Verify:** `npm test -- src/lib/batch` · `npm run dev` (happy path)

---

## Phase 9 — Virtualized home table + README

1000+ rows, sorting; full README and manual QA checklist.

**Verify:** `npm test` · scroll + checklist
