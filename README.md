# Batch Transactions Processing

A frontend take-home project for uploading batch transfers from CSV, validating each record, and adding valid transactions to a sortable transactions table.

## Overview

This app starts with a seeded list of transactions and lets the user submit additional transfers through a 3-step batch upload flow:

- Enter batch metadata such as batch name and approver.
- Upload a CSV file with transfer records.
- Review row-level validation results before submitting.
- See a batch summary and append valid transactions to the home table.

The implementation is fully client-side and focuses on clarity, validation, and a smooth review flow for bulk transaction input.

## Features

- Sortable transactions table on the home screen.
- Virtualized table rendering for efficient large-list display.
- Multi-step batch transfer modal built with a reducer-based wizard state.
- CSV parsing with header normalization and clear file-level errors.
- Row-by-row field validation with inline error highlighting.
- Summary step showing valid record count, total amount, and average amount.
- Submission flow that imports only valid rows into the transaction list.

## Tech Stack

- React 19
- TypeScript
- Vite
- Material UI
- Zod
- PapaParse
- TanStack Virtual
- Vitest + Testing Library
- ESLint

## Getting Started

### Requirements

- Node.js `24.x`
- npm

The project enforces the Node version during install. If you use `nvm`, run:

```bash
nvm use
```

### Install and run

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Available Scripts

```bash
npm run dev
npm run build
npm run preview
npm run test
npm run test:watch
npm run lint
npm run lint:fix
```

## Implementation Notes

- CSV parsing is handled on the client with `PapaParse`.
- Validation is centralized with `Zod` and mapped back to per-field UI errors.
- Transactions are stored in React context for this exercise. (something like Zustand could've been used as well, but for this scope there was no need to install another lib)
- The home table is "virtualized" to support large number of rows, and also it supports sorting by date, account number, account holder, amount, and status.
- The app ships with seed data so the transaction table is populated on first load, and different statuses are showcased

## Project Structure

```text
src/
  components/        UI components, modal steps, and table rendering
  context/           transaction store
  data/              seed transactions and static approvers
  hooks/             wizard reducer hook
  lib/               CSV parsing, validation, formatting, and batch helpers
  pages/             page-level UI
  tests/             shared test utilities and mocks
  types/             domain and UI types
```

## AI Collaboration

This project was developed with support from AI coding tools as an accelerator, not as an unreviewed source of truth. AI was used to help speed up implementation and refine parts of the solution, while the final decisions, review, and validation remained under mine control.

- AI helped with: scaffolding, brainstorming, refactoring ideas, documentation, code explanation, repetitive edits.
- I still owned directly: requirements interpretation, architecture, validation rules, UI decisions, tech stack decissions and final review.
- How I verified outputs: manual testing, automated tests, linting, build checks, and code inspection.

I used AI tools as a pair programming assistant during development. They helped me break down the work, reason about component structure, explain implementation details, and speed up some documentation and refactoring tasks. I reviewed all generated suggestions, adapted them to the project requirements, and verified the final result through testing, linting, and manual validation of the whole app flow.

## Testing

The project includes unit and component tests around core behaviors such as CSV parsing, validation, sorting, summary logic, and wizard interactions.

Run the test suite with:

```bash
npm run test
```

You can also run linting and a production build for extra verification:

```bash
npm run lint
npm run build
```

