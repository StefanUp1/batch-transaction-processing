# Batch Transaction Processing

Senior FE take-home: batch CSV transfers, validation, and transaction table.

**Build order:** 1 home UI → 2 store → 3–4 modal → **5 parse · 6 display · 7 validate · 8 summary+submit** — see [docs/PHASES-SUMMARY.md](docs/PHASES-SUMMARY.md).

## Quick start

```bash
nvm use
npm install
npm run dev
```

Requires **Node.js 24.x** (see `.nvmrc`).

## Documentation

| Doc | Description |
|-----|-------------|
| **[docs/INSTRUCTIONS.md](docs/INSTRUCTIONS.md)** | Main setup, commands, stack, workflow |
| **[docs/PHASES-SUMMARY.md](docs/PHASES-SUMMARY.md)** | Short phased checklist (0–9) |
| **[docs/IMPLEMENTATION-PLAN.md](docs/IMPLEMENTATION-PLAN.md)** | Full implementation plan (requirements, architecture, phases) |

## Scripts

```bash
npm run dev      # development
npm test         # Vitest
npm run build    # production build
```
