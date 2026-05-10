# Real Estate Manager

Angular 17 take-home project for managing real estate deals.

## Quick Start

- Node.js 18+
- npm 9+

```bash
npm install
npm start
```

App runs at http://localhost:4200.

## Demo Credentials

- Username: `demo`
- Password: `safe123`

## What Is Implemented

- Login screen with reactive form validation
- Route protection with an auth guard
- Deals list with seeded in-memory data
- Add deal form (name, purchase price, address, NOI)
- Auto-calculated cap rate
- Filtering by:
  - deal name (case-insensitive)
  - purchase price (greater than / less than)

## Technical Choices

- Angular 17 standalone components
- Signals + computed state
- Reactive forms
- Lazy-loaded feature routes
- Tailwind for styling
- Jest + Testing Library for unit/component tests

## Project Structure

```text
src/app/
  core/
    auth.guard.ts
  features/
    auth/
      auth.service.ts
      login/
    deals/
      components/
      deal.model.ts
      deal.utils.ts
      deals.component.ts
      deals.service.ts
  app.routes.ts
```

## Scripts (main)

```bash
npm start      # dev server
npm run build  # production build
npm test       # jest tests
```

## Scope Notes

This project intentionally keeps auth and deals data in memory and does not include backend persistence. The focus is Angular implementation quality within take-home challenge constraints.
