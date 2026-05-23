# Batch Transaction Processing — Phases (Simplified)

Short overview of each implementation phase.

- **Setup & commands:** [INSTRUCTIONS.md](./INSTRUCTIONS.md)
- **Full spec & architecture:** [IMPLEMENTATION-PLAN.md](./IMPLEMENTATION-PLAN.md)

**Stack:** React + TypeScript, Vite, MUI, Zod, Papa Parse, Zustand, `@tanstack/react-virtual`, Vitest + RTL.

**Workflow:** Complete one phase → run its tests → approve → start the next phase.

**Build order:** Home UI (mock) → store → modal (through Step 1) → **domain layer** → Step 2/3 → virtualize → README.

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

## Phase 5 — Domain layer

CSV parsing, validation, batch summary — pure `lib/`. **No Papa Parse / Zod before this phase.**

**Verify:** `npm test -- src/lib`

---

## Phase 6 — Step 2 review + validation

Wire domain into wizard: parse on Step 1→2, review table, error highlights; block Step 2→3 until valid.

**Verify:** `npm test` · validation CSV in browser

---

## Phase 7 — Step 3 summary + submit

Summary stats; submit → pending rows on home.

**Verify:** `npm test` · happy path in browser

---

## Phase 8 — Virtualized home table + README

1000+ rows, sorting; full README and manual QA checklist.

**Verify:** `npm test` · scroll + checklist
