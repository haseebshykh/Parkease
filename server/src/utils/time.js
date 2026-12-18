import { env } from "../config/env.js";
import {
  calculateParkingBill,
  graceThreshold,
  isValidDateText,
  isValidTimeText,
  pad,
  parseFixedOffsetDateTime,
  validateBookingWindow
} from "./timeCore.js";

export { calculateParkingBill, graceThreshold, isValidDateText, isValidTimeText, validateBookingWindow };

export function normalizeVehicleNo(value) {
  return String(value || "").trim().toUpperCase().replace(/\s+/g, "");
}

export function normalizeCnic(value) {
  return String(value || "").replace(/\D/g, "");
}

export function parseBusinessDateTime(dateText, timeText) {
  return parseFixedOffsetDateTime(dateText, timeText, env.businessUtcOffsetMinutes);
}

function getZonedParts(date = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: env.businessTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  });
  return Object.fromEntries(formatter.formatToParts(date).filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
}

export function businessNowParts(date = new Date()) {
  const parts = getZonedParts(date);
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
    second: parts.second,
    timeZone: env.businessTimeZone
  };
}

export function formatBusinessDateTime(date) {
  if (!date) return { date: "", time: "", timeZone: env.businessTimeZone };
  return businessNowParts(new Date(date));
}

export function startOfBusinessDayUtc(date = new Date()) {
  const parts = getZonedParts(date);
  const businessMidnightUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  return new Date(businessMidnightUtc - env.businessUtcOffsetMinutes * 60 * 1000);
}

export function buildReceiptNo() {
  const now = new Date();
  return `PER-${now.getTime()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}
