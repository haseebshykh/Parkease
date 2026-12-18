import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/parkease",
  jwtSecret: process.env.JWT_SECRET || "parkease_development_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  autoSeed: String(process.env.AUTO_SEED || "false").toLowerCase() === "true",
  businessTimeZone: process.env.BUSINESS_TIME_ZONE || "Asia/Karachi",
  businessUtcOffsetMinutes: Number(process.env.BUSINESS_UTC_OFFSET_MINUTES || 300),
  bookingSweepMs: Number(process.env.BOOKING_SWEEP_MS || process.env.NO_SHOW_SWEEP_MS || 10000)
};
