# ParkEase — Phase 3 Final Revision Notes

## Final assessed application scope

The final assessed deliverable is the browser-based React web application in `client/` and the Express REST API in `server/`. The separate Expo/React Native `mobile/` application is excluded from this final submission package. The application must be started with the npm scripts in the root README and opened in a browser.

## Technology choices

- Frontend: React, React Router, Vite, React Bootstrap and CSS.
- Backend: Node.js and Express REST API.
- Database: MongoDB with Mongoose models.
- Authentication: JWT bearer tokens and hashed passwords.
- Communication: browser HTTP requests through `client/src/services/api.js` to the project's own `/api` endpoints.
- Responsive layout: CSS media queries in `client/src/styles.css`.

## Project organization

- `client/src/components/`: reusable interface components.
- `client/src/context/`: authentication and parking state.
- `client/src/pages/`: customer, operator and administrator pages.
- `client/src/routes/`: protected route handling.
- `client/src/services/`: API communication and browser storage.
- `client/src/utils/`: date and formatting helpers.
- `server/src/config/`: environment and database configuration.
- `server/src/middleware/`: authentication, validation and error handling.
- `server/src/models/`: MongoDB models.
- `server/src/routes/`: REST endpoint definitions.
- `server/src/seed/`: demo data and database seeding.
- `server/src/services/`: booking and settings business logic.
- `server/src/utils/`: time, JWT, serialization and shared helpers.
- `server/tests/`: automated backend policy tests.

## Development and refinement decisions

1. The final assessed application is limited to the web client and backend; the mobile application is not part of this submission package.
2. Utility, configuration, route, model and business-service code is separated into dedicated folders rather than being mixed with application entry points.
3. Booking-time calculations are isolated in pure utility functions so their boundaries can be tested without a database.
4. Booking expiry uses conditional database updates, and slot release checks for other active bookings before marking a slot available.
5. The frontend uses a shared API service to send HTTP requests to the project's own backend.
6. Responsive breakpoints are implemented in the web stylesheet for desktop, tablet and mobile viewport widths.
7. Automated policy coverage has been expanded to include invalid date/time input, past booking rejection, grace-period threshold, minimum billing duration and billing increments.

## Relationship to the Phase 1 proposal

The Phase 1 presentation was not supplied during this code revision, so a slide-by-slide comparison with the original concept cannot be verified here. The items above document implementation and scope decisions visible in the current source code. Any additional difference from the original proposal should be checked against the student's Phase 1 presentation before submission.

## Verification status

- Backend policy tests: executed in this environment; see `VALIDATION_REPORT.md` for the exact result.
- Frontend production build: not verified in this environment because frontend dependencies were unavailable and package installation timed out.
- Full browser/database workflow: still requires local execution with MongoDB and both application processes running.
