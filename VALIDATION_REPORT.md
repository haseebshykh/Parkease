# ParkEase Final Professional V3 — Validation Report

Validation date: 2026-07-26

## Tests completed successfully in the build environment

- All backend JavaScript source files passed `node --check` syntax validation.
- All React web and React Native JavaScript/JSX files passed parser validation.
- Local source imports were checked against existing files.
- Project JSON files were parsed successfully.
- Four web and four mobile carousel assets were confirmed as valid 1600 × 900 JPEG images.
- Roman Urdu UI-marker scan found no known Roman Urdu customer-facing text.
- Role route and navigation-marker checks confirmed customer, operator and administrator route definitions.
- Password-change frontend and backend markers were confirmed.
- Backend permission middleware is present on operator, administrator and role-specific support routes.
- Receipt print CSS and mobile Expo Print integration markers were confirmed.
- ZIP exclusions were checked for `.env`, `node_modules`, build output and Expo cache folders.

## Automated booking-policy tests

The following six tests passed through `node --test` using the same dependency-free policy helpers used by the backend:

1. Asia/Karachi `2026-07-25 22:20` converts to the correct UTC instant.
2. Check-in at the reserved time is not expired.
3. Check-in at four minutes is not expired.
4. The booking is expired exactly at five minutes.
5. Exactly 48 hours is accepted; 48 hours and one minute is rejected.
6. A 90-minute stay at PKR 80 per hour produces PKR 120.

Run them again with:

```powershell
npm run test:policy
```

## Source-level acceptance checks

Confirmed in source:

- `CONFIRMED → CHECKED_IN → COMPLETED` booking lifecycle.
- `RESERVED → OCCUPIED → AVAILABLE` slot lifecycle.
- `CONFIRMED → EXPIRED` with slot release.
- Cancelled, expired and completed bookings are rejected for check-in.
- Final billing amount is calculated on the backend.
- A payment record is unique per booking.
- Web receipt has a single printable area and hides navigation during print.
- Mobile receipt has a single preview and a Print Receipt action.
- Operator print/close handlers refresh data and navigate back to Dashboard.

## Runtime tests that still require the target Windows computer

A live MongoDB service, installed project dependencies, browser UI and physical Expo Go device were not available together in the build environment. Therefore, the following must be run on the target computer before claiming live production readiness:

- Register/login against a live MongoDB database.
- Execute simultaneous database check-in and expiration requests.
- Verify all web buttons visually in Chrome/Edge.
- Verify all mobile navigation and Android back behavior in Expo Go.
- Submit complaint, feedback and contact forms into MongoDB.
- Complete real operator check-in, billing, payment, checkout and slot refresh.
- Open and close the operating-system print dialog on the target device.

These limitations are stated intentionally; no live browser, database or device test is claimed where it was not performed.

## External integrations not included

- No SMTP credentials or outbound email service are included. Contact messages are stored for administrator review.
- No real JazzCash, Easypaisa, card or bank payment gateway is connected. The operator records the confirmed payment method and the backend records the transaction.
- Public deployment still requires HTTPS, secure secrets, backup policy, monitoring and deployment security review.
