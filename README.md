# ParkEase — Web-Based Smart Parking Management System

ParkEase is a responsive web application for managing parking reservations and daily parking operations. The submitted web solution uses React (Vite) for the browser interface, Node.js/Express for the REST API, and MongoDB for persistent data.

> **Final submission scope:** This is a browser-based web application, not a React Native or Expo mobile application. The assessed frontend is the React web client in `client/`, connected to the Express API in `server/`. The separate `mobile/` application is intentionally excluded from this submission.

## 1. Technology and architecture

- Frontend: React 19, React Router, Vite, React Bootstrap and CSS.
- Backend: Node.js, Express 4 and JSON REST endpoints.
- Database: MongoDB with Mongoose models.
- Authentication: JWT-based sessions and password hashing.
- Frontend/backend communication: HTTP requests through `client/src/services/api.js`.
- Responsive layout: CSS breakpoints in `client/src/styles.css` for desktop, tablet and mobile widths.

### Main folders

```text
ParkEase/
├── client/                 # React web application
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── context/        # Authentication and parking state
│       ├── pages/          # Customer, operator and admin screens
│       ├── routes/         # Protected route handling
│       ├── services/       # HTTP API and browser storage
│       ├── styles.css      # Responsive and print styles
│       └── utils/          # Date and display formatting helpers
├── server/                 # Express REST API
│   ├── src/
│   │   ├── config/         # Environment and database setup
│   │   ├── constants/      # Shared status constants
│   │   ├── middleware/     # Authentication, validation and errors
│   │   ├── models/         # MongoDB/Mongoose models
│   │   ├── routes/         # HTTP route definitions
│   │   ├── seed/           # Demo database seed scripts
│   │   ├── services/       # Business rules and booking operations
│   │   └── utils/          # JWT, time, serialization and helpers
│   └── tests/              # Automated backend policy tests
├── TESTING_GUIDE.md        # Detailed manual test procedures
├── SCREENCAST_SCRIPT.md    # Demonstration narration plan
└── README.md
```

## 2. Prerequisites

Install the following before running the web application:

| Software | Required version | Purpose |
|---|---:|---|
| Windows | 10/11 (or compatible OS) | Development environment used in this guide |
| Node.js | 20.19 or newer | JavaScript runtime |
| npm | 10 or newer (bundled with Node.js 20.19+) | Package installation and scripts |
| MongoDB | 7.x or compatible supported server, or MongoDB Atlas | Database |
| Web browser | Current Chrome, Edge or Firefox | Run and test the web interface |
| Visual Studio Code | Current version (recommended) | Open and edit source files |

**Important:** Run this project in a desktop or mobile web browser. Do not use Expo Go, Android Studio, or a React Native launcher; they are not part of this web submission.

## 3. Installation on Windows

### Step 1 — Extract and open

Extract the ZIP to a short folder path, for example `C:\Projects\ParkEase`, then open that folder in Visual Studio Code.

### Step 2 — Create environment files

Copy `server\.env.example` to `server\.env` and `client\.env.example` to `client\.env`.

Use the following local development values in `server\.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/parkease
JWT_SECRET=replace-this-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
AUTO_SEED=false
BUSINESS_TIME_ZONE=Asia/Karachi
BUSINESS_UTC_OFFSET_MINUTES=300
BOOKING_SWEEP_MS=10000
```

In `client\.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Replace the example JWT secret with a private random value. Do not submit real `.env` files or production secrets.

### Step 3 — Install web and backend dependencies

Open PowerShell in the project root and run:

```powershell
npm install
npm run install-all
```

The `install-all` command installs the server and web client dependencies only.

### Step 4 — Start MongoDB

Start your local MongoDB service, or configure `MONGO_URI` with your MongoDB Atlas connection string. For a local Windows service, check its status in PowerShell:

```powershell
Get-Service MongoDB
```

If required, start PowerShell as Administrator and run:

```powershell
Start-Service MongoDB
```

### Step 5 — Add demonstration data

From the project root:

```powershell
npm run seed
```

**Warning:** The seed operation resets the ParkEase demonstration collections. Do not run it against a database containing data you need to keep.

### Step 6 — Start the backend API

Open a PowerShell terminal in the project root:

```powershell
npm run server
```

The API listens on port `5000`. Check its health endpoint in a browser:

`http://localhost:5000/api/health`

### Step 7 — Start the React web application

Open a second terminal in the project root:

```powershell
npm run client
```

Open `http://localhost:5173` in Chrome or Edge. Keep both terminals and MongoDB running while using the application.

## 4. Demonstration accounts

After successfully seeding the local demonstration database, use these accounts:

| Role | Email | Password |
|---|---|---|
| Customer | `user@parkease.com` | `user123` |
| Operator | `operator@parkease.com` | `operator123` |
| Administrator | `admin@parkease.com` | `admin123` |

These are demonstration credentials only. Do not use them in a public deployment.

## 5. Available web functionality

### Customer

- Register and log in.
- View parking slots and availability.
- Create, view and cancel reservations.
- View booking history and change password.
- Submit complaints, feedback and contact messages.
- View customer privacy and terms pages.

### Operator

- Search bookings by booking code, vehicle registration, CNIC or customer details.
- Verify and check in confirmed bookings.
- View occupied vehicles.
- Calculate checkout charges using backend-recorded timestamps.
- Record payment and complete checkout.
- Print a checkout receipt and access operator support/legal pages.

### Administrator

- View dashboard, booking and revenue summaries.
- Manage parking slots, users and operators.
- Review bookings, payments, complaints, feedback and contact messages.
- Manage supported system settings.

## 6. Business rules implemented by the backend

- Reservations are limited to future entry times within the next 48 hours.
- A confirmed booking that has not been checked in expires at the five-minute grace-period boundary after its scheduled entry.
- Booking expiration and operator check-in use conditional database updates to prevent both operations from succeeding for the same confirmed booking.
- Expired and cancelled reservations release their slots when no other active booking blocks the slot.
- Checkout billing is calculated by the backend from actual entry and exit timestamps and the stored hourly rate.
- Business date/time handling uses `Asia/Karachi` (UTC+05:00).

## 7. Tests

Run the automated backend policy tests from the project root:

```powershell
npm run test:policy
```

The current automated suite contains eleven tests covering Karachi time conversion, invalid date/time input, the five-minute check-in grace period, the 48-hour booking boundary, past-booking rejection and parking-bill calculations. Follow `TESTING_GUIDE.md` for detailed manual browser test procedures, actions and expected results. See `VALIDATION_REPORT.md` for the distinction between checks completed in the development environment and checks that still require a local browser/database run.

## 8. Production limitations

This project is configured for local development and academic demonstration. Before a public launch, it needs production hosting, HTTPS, secure environment secrets, database backups, monitoring and a deployment security review. No live JazzCash, Easypaisa, card or bank payment gateway is connected. Contact messages are saved for administrator review; outbound email is not configured.
