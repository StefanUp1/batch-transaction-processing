# Batch Transaction Processing — Instructions

| Document | Purpose |
|----------|---------|
| [PHASES-SUMMARY.md](./PHASES-SUMMARY.md) | Short checklist — phases 0–9 |
| [IMPLEMENTATION-PLAN.md](./IMPLEMENTATION-PLAN.md) | Full plan |

---

## Prerequisites

```bash
nvm use && npm install
npm run dev
npm test
```

**Node.js 24.x** — see `.nvmrc`. Use **TypeScript: Workspace Version** in the editor.

---

## Phased workflow (current order)

| Phase | Focus |
|-------|--------|
| 0 | Scaffold ✅ |
| 1 | Home UI — mock data, table, chips, sort ✅ |
| 2 | Zustand store — wire home ✅ |
| 3 | Modal shell — dialog, stepper, placeholders ✅ |
| 4 | Step 1 — upload form (form gate only) ✅ |
| **5** | **CSV parsing** — Papa Parse, `lib/csv/` ✅ |
| **6** | **Display parsed data** — Step 2 table (parse only, no validation UI) |
| **7** | **Row validation** — `lib/validation/` + highlights + Step 2→3 gate |
| 8 | **Summary + submit** — `computeSummary` + Step 3 UI |
| 9 | Virtualize + README |

Approve each phase before the next.

**Step 2 order:** parse → show rows → then validate (do not combine display + validation in one phase).

---

## Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server |
| `npm test` | Vitest |
| `npm run build` | Production build |
