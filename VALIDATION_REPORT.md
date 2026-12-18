# ParkEase — Phase 3 Final Validation Report

## Scope

The assessed application in this package is the browser-based React web client in `client/` connected to the Node.js/Express REST API in `server/`. The separate React Native application is excluded from this web-only archive. The package does not contain a mobile-app entry point.

## Source-structure checks

- React browser client is separated into `client/`.
- Express backend is separated into `server/`.
- Backend configuration, middleware, models, routes, seed scripts, services and utilities are organized into dedicated directories under `server/src/`.
- Frontend pages, components, contexts, routes, services, styles and utilities are organized under `client/src/`.
- Environment templates are provided as `.env.example` files; real secrets are not included.
- Root, client and server package manifests and lockfiles are included.
- The `mobile/` directory is excluded from this web-only submission archive.

## Automated test execution

Command executed from the project root:

```powershell
npm run test:policy
```

Result: **11 tests passed, 0 failed**.

Coverage includes:

1. Asia/Karachi local date/time conversion to UTC.
2. Invalid calendar date and time rejection.
3. Check-in at the scheduled time.
4. Check-in within the five-minute grace period.
5. Expiration at the exact five-minute boundary.
6. Grace-threshold calculation.
7. Rejection of past and invalid booking timestamps.
8. The 48-hour booking-window boundary.
9. Minimum one-minute billing.
10. Actual-time parking billing.
11. Rounding to the configured billing increment.

## Checks not completed in this environment

- Frontend production build was attempted but could not run because the Vite executable was not installed in the available client dependencies (`vite: not found`).
- Installing backend dependencies was attempted with `npm ci --prefix server`, but the operation timed out in this environment.
- Full live integration testing with MongoDB and browser-based customer/operator/administrator workflows has not been performed here.
- Responsive behavior is documented in `TESTING_GUIDE.md`, but must be visually verified in a browser at desktop, tablet and mobile viewport sizes.

## Required local verification before submission

1. Install dependencies using the README instructions.
2. Start MongoDB and seed the demo database.
3. Start the Express API and verify `/api/health`.
4. Start the React client and complete the manual tests in `TESTING_GUIDE.md`.
5. Run `npm run build` and retain the successful terminal output.
6. Record actual test outcomes and evidence filenames in the testing guide.

This report distinguishes automated checks actually run from live checks that remain outstanding. No unperformed browser or database test is marked as passed.
