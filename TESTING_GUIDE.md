# ParkEase — Testing Guide

## Test environment

- Run MongoDB and seed the demonstration database.
- Start the Express API with `npm run server`.
- Start the React client with `npm run client`.
- Open `http://localhost:5173` in a current desktop browser.
- Use the demonstration accounts listed in `README.md`.
- Use a separate private/incognito browser session when testing different roles so that one role's authentication does not carry into another test.

## Test case format

For each case, record the date, browser, tester, actual result and outcome (Pass/Fail). Capture a screenshot for the key successful and unsuccessful outcomes. Do not mark a case passed until the action has been performed against the running application and database.

## Manual functional test cases

| ID | Feature | Preconditions | Actions to perform | Expected result |
|---|---|---|---|---|
| WEB-01 | Public home page | Client and API are running | Open `/`; wait for the page and parking summary to load; use the main navigation links | Home page renders without a blank screen; navigation opens the selected public page; slot information is displayed when the API returns data |
| WEB-02 | Customer registration | A new email and CNIC are available | Open Register; enter valid name, email, CNIC and password; submit; attempt a second registration with the same email or CNIC | First valid registration is accepted; duplicate identity details are rejected with a visible validation message |
| WEB-03 | Customer login | Seed data exists | Open Login; enter customer demo email and password; submit; refresh the customer dashboard | Customer is authenticated and reaches the customer area; refreshing restores the authenticated session while the token remains valid |
| WEB-04 | Invalid login | Logged out | Enter an incorrect password for a known demo account and submit | Login is rejected; a clear error is shown; protected customer pages remain inaccessible |
| WEB-05 | Slot availability | Customer is logged in | Open Slots; inspect slot type, status and hourly price; refresh the page | Slot inventory is loaded from the API; status and price are displayed; refresh retrieves current server data |
| WEB-06 | Successful reservation | Customer logged in; at least one compatible slot is available | Choose an available slot; enter a future entry date/time within 48 hours and valid vehicle details; submit | Booking is created; a booking reference/status is shown; the selected slot is no longer offered as freely available for an overlapping reservation |
| WEB-07 | Booking window validation | Customer logged in | Attempt a reservation with a past entry time; then attempt one beyond 48 hours | Both invalid attempts are rejected and the interface displays the server validation response |
| WEB-08 | Booking history | Customer has at least one reservation | Open Booking History; inspect booking reference, slot, vehicle, scheduled time and status | The signed-in customer's bookings are displayed; unrelated users' bookings are not exposed |
| WEB-09 | Cancellation | Customer has a cancellable reservation | Open booking history; select Cancel; confirm the action; revisit Slots | Booking status changes to cancelled; its slot is released when no other active booking blocks it |
| WEB-10 | Change password | Customer logged in | Open Settings; enter current password, a valid new password and matching confirmation; submit; log out; log in with the new password | Password change succeeds; old password no longer authenticates; new password authenticates |
| WEB-11 | Customer support | Customer logged in | Open Support; submit a complaint with required category and description; submit feedback/contact message where available | Form submission is acknowledged; the saved record is available to the administrator support area |
| WEB-12 | Operator access control | Logged in as customer | Enter `/operator` and `/admin` directly in the address bar | Customer is denied access or redirected; protected operator/admin data is not rendered |
| WEB-13 | Operator booking search | Log in as operator | Open Operator dashboard; search for a seeded or newly created booking using its booking code; repeat with vehicle registration if available | Matching booking is returned with customer, vehicle, slot and status details; a non-matching query produces an empty/no-result state |
| WEB-14 | Operator check-in | A confirmed, non-expired booking exists | Search the booking; click Verify & check in; confirm the resulting status and slot state | Booking becomes checked in; actual entry is recorded by the server; slot becomes occupied |
| WEB-15 | Operator checkout and payment | A booking is checked in | Find the active booking; calculate checkout bill; review the amount; select a payment method; complete checkout | Backend returns the calculated bill; payment is recorded; booking becomes completed; slot is released; receipt preview is available |
| WEB-16 | Administrator dashboard | Log in as administrator | Open `/admin`; inspect totals, recent bookings, support and report sections | Admin dashboard loads administrator-only metrics and records |
| WEB-17 | Administrator slot management | Administrator logged in | Open Manage Slots; create a test slot; edit its attributes; change its status; delete the test slot if safe | Each permitted change is saved by the API and reflected after refresh; invalid data is rejected |
| WEB-18 | Administrator user/support management | Administrator logged in and test records exist | Open user/support screens; inspect records; change an allowed status or approve a test feedback record | API accepts authorized changes; updated values appear after refresh |
| WEB-19 | Responsive layout | Application running | In browser developer tools, set viewport to 1440px, 768px and 375px; inspect home, slots, login and dashboard; try navigation and forms | Content reflows without horizontal page overflow; navigation, cards, forms and tables remain usable at desktop, tablet and mobile widths |
| WEB-20 | API unavailable state | Stop backend after client has loaded | Refresh a data-driven page or trigger a data request | Application shows a controlled error/empty state rather than an unhandled blank screen; restarting the API allows data requests to work again |
| WEB-21 | Print receipt | A checkout receipt is available | Open receipt preview; select Print; inspect print preview; cancel the print dialog | Receipt content is legible; application navigation and unrelated controls are omitted from the print layout |

## Automated backend policy tests

Run:

```powershell
npm run test:policy
```

Current automated tests:

1. Asia/Karachi local entry text converts to the expected UTC instant.
2. Check-in at the reserved time remains valid.
3. Check-in four minutes after reserved entry remains inside the grace period.
4. A booking expires exactly at the five-minute boundary.
5. Exactly 48 hours is accepted while 48 hours and one minute is rejected.
6. A 90-minute stay at PKR 80 per hour calculates to PKR 120.

## Test evidence record

Use this table during the final live test. Fill in the actual outcome and evidence filename; do not pre-mark results as passed.

| Test ID | Actual result / notes | Pass or fail | Evidence filename |
|---|---|---|---|
| WEB-01 to WEB-05 |  |  |  |
| WEB-06 to WEB-10 |  |  |  |
| WEB-11 to WEB-15 |  |  |  |
| WEB-16 to WEB-18 |  |  |  |
| WEB-19 to WEB-21 |  |  |  |
| Automated policy tests | Record terminal output and date |  |  |

## Important testing boundary

The automated policy tests do not replace live end-to-end tests. Registration, authentication, database persistence, role permissions, booking/check-in concurrency, payment recording, browser responsiveness and printing must be verified with the application running against MongoDB before the final submission.
