import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import { env } from "./config/env.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import operatorRoutes from "./routes/operatorRoutes.js";
import slotRoutes from "./routes/slotRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { getSettings } from "./services/settingsService.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(helmet({ crossOriginEmbedderPolicy: false }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origin === env.clientUrl || env.nodeEnv !== "production") return callback(null, true);
      return callback(new Error("Origin is not allowed by ParkEase CORS policy."));
    },
    credentials: true
  })
);
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 400,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Please try again later." }
  })
);

app.get("/api/health", async (req, res, next) => {
  try {
    const settings = await getSettings();
    res.json({
      success: true,
      message: "ParkEase API is running.",
      businessName: settings.businessName,
      bookingWindowHours: settings.bookingWindowHours,
      gracePeriodMinutes: settings.gracePeriodMinutes,
      timeZone: settings.timeZone || env.businessTimeZone,
      open: "24/7"
    });
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/operator", operatorRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/admin", adminRoutes);

const clientBuildPath = path.join(__dirname, "../../client/dist");
app.use(express.static(clientBuildPath));
app.get("*", (req, res, next) => {
  if (req.originalUrl.startsWith("/api")) return next();
  res.sendFile(path.join(clientBuildPath, "index.html"), (error) => {
    if (error) next();
  });
});

app.use(notFound);
app.use(errorHandler);

export default app;
