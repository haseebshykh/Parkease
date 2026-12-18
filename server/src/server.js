import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { seedDatabase } from "./seed/seedDatabase.js";
import { expireOverdueBookings, migrateLegacyParkingStatuses } from "./services/bookingService.js";

await connectDB();
await migrateLegacyParkingStatuses();

if (env.autoSeed) {
  await seedDatabase();
}

await expireOverdueBookings().catch((error) => {
  console.error("Initial booking-expiration sweep failed:", error.message);
});

const server = app.listen(env.port, () => {
  console.log(`ParkEase API running on port ${env.port}`);
  console.log(`Business timezone: ${env.businessTimeZone}`);
  console.log("Automatic five-minute booking expiration is active.");
});

const bookingSweepTimer = setInterval(() => {
  expireOverdueBookings().catch((error) => {
    console.error("Booking-expiration sweep failed:", error.message);
  });
}, Math.max(10000, env.bookingSweepMs));
bookingSweepTimer.unref?.();

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error.message);
  server.close(() => process.exit(1));
});
