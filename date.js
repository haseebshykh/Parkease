export const BUSINESS_TIME_ZONE = "Asia/Karachi";
export const BUSINESS_UTC_OFFSET_MINUTES = 300;

function pad(value) {
  return String(value).padStart(2, "0");
}

function businessParts(date = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  });
  return Object.fromEntries(
    formatter.formatToParts(date).filter((part) => part.type !== "literal").map((part) => [part.type, part.value])
  );
}

export function todayString() {
  const parts = businessParts();
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function nextHourString() {
  return defaultEntryParts().time;
}

export function defaultEntryParts() {
  const parts = businessParts(new Date(Date.now() + 60 * 60 * 1000));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function isValidDateString(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

export function isValidTimeString(value) {
  const match = /^(\d{2}):(\d{2})$/.exec(String(value));
  if (!match) return false;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

export function businessDateTime(dateText, timeText) {
  if (!isValidDateString(dateText) || !isValidTimeString(timeText)) return null;
  const [year, month, day] = String(dateText).split("-").map(Number);
  const [hour, minute] = String(timeText).split(":").map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour, minute) - BUSINESS_UTC_OFFSET_MINUTES * 60 * 1000);
}

export function bookingWindowError(dateText, timeText, hours = 48) {
  const target = businessDateTime(dateText, timeText);
  if (!target) return "Use a valid entry date (YYYY-MM-DD) and time (HH:MM).";
  const difference = target.getTime() - Date.now();
  if (difference < 0) return "Past entry dates or times cannot be booked.";
  if (difference > hours * 60 * 60 * 1000) {
    return "You are trying to book the parking slot too early. Our system only allows bookings within the next 48 hours. Please select an entry date and time within the next two days.";
  }
  return "";
}

export function formatDate(value) {
  if (!value) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    const [year, month, day] = String(value).split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day, 12));
    return date.toLocaleDateString("en-PK", { timeZone: BUSINESS_TIME_ZONE, year: "numeric", month: "short", day: "numeric" });
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-PK", { timeZone: BUSINESS_TIME_ZONE, year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-PK", { timeZone: BUSINESS_TIME_ZONE, year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function formatDuration(minutes) {
  const value = Number(minutes || 0);
  const hours = Math.floor(value / 60);
  const mins = value % 60;
  if (!hours) return `${mins} min`;
  if (!mins) return `${hours} hr${hours === 1 ? "" : "s"}`;
  return `${hours} hr ${mins} min`;
}
