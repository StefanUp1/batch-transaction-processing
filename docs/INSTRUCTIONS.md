# Batch Transaction Processing — Instructions

| Document | Purpose |
|----------|---------|
| [PHASES-SUMMARY.md](./PHASES-SUMMARY.md) | Short checklist — phases 0–8 |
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
| 1 | Home UI — mock data, table, chips, sort |
| 2 | Zustand store — wire home |
| 3 | Modal shell — dialog, stepper, placeholders |
| 4 | Step 1 — upload form (no real CSV parse yet) |
| **5** | **Domain layer** — Papa Parse + Zod + summary |
| 6 | Step 2 — validation UI (uses domain) |
| 7 | Step 3 — summary + submit |
| 8 | Virtualize + README |

Approve each phase before the next.

**Domain is Phase 5** — intentionally after home, store, and Step 1 UI exist.

---

## Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server |
| `npm test` | Vitest |
| `npm run build` | Production build |
