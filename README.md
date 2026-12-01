# ParkEase React Native Mobile App — Expo SDK 54

This mobile client connects to the ParkEase Express API and supports three roles:

- Customer: booking, multiple vehicles, booking history, complaints, feedback and contact.
- Operator: booking search, verification, actual check-in, exit bill, payment, receipt and slot release.
- Administrator: dashboard, slots, bookings, users, operators, complaints, feedback, contacts, payments and settings.

## Run on a physical Android phone

1. Keep the Express backend running on port 5000.
2. Connect the phone and laptop to the same Wi-Fi.
3. Find the laptop Wi-Fi IPv4 address using `ipconfig`.
4. Copy `.env.example` to `.env` and set:

```env
EXPO_PUBLIC_API_URL=http://YOUR-LAPTOP-IP:5000/api
```

5. Install and start:

```powershell
npm install --no-audit --no-fund
npx expo install --fix
npx expo start -c
```

6. Scan the QR code with Expo Go.

## Demo accounts

```text
Customer: user@parkease.com / user123
Operator: operator@parkease.com / operator123
Admin: admin@parkease.com / admin123
```

## Important

- The backend must remain running while the app is used.
- The mobile application cannot use `localhost` for a backend running on the laptop.
- Windows Firewall must allow Node.js on private networks.
- ParkEase refreshes operational data every 20 seconds and also supports pull-to-refresh.
