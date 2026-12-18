export const BUSINESS_TIME_ZONE = "Asia/Karachi";
export const BUSINESS_UTC_OFFSET_MINUTES = 300;
export const BOOKING_WINDOW_MESSAGE = "You are trying to book the parking slot too early. Our system only allows bookings within the next 48 hours. Please select an entry date and time within the next two days.";

function pad(value) {
  return String(value).padStart(2, "0");
}

function karachiParts(date = new Date()) {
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

export function toBusinessDateTime(dateText, timeText) {
  const dateParts = String(dateText || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const timeParts = String(timeText || "").match(/^(\d{2}):(\d{2})$/);
  if (!dateParts || !timeParts) return null;

  const year = Number(dateParts[1]);
  const month = Number(dateParts[2]);
  const day = Number(dateParts[3]);
  const hour = Number(timeParts[1]);
  const minute = Number(timeParts[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (calendarCheck.getUTCFullYear() !== year || calendarCheck.getUTCMonth() !== month - 1 || calendarCheck.getUTCDate() !== day) return null;

  return new Date(Date.UTC(year, month - 1, day, hour, minute) - BUSINESS_UTC_OFFSET_MINUTES * 60 * 1000);
}

export function validateBookingWindow(dateText, timeText) {
  const target = toBusinessDateTime(dateText, timeText);
  if (!target) return { valid: false, message: "Please provide a valid entry date and time." };
  const now = new Date();
  if (target.getTime() < now.getTime()) {
    return { valid: false, message: "Past entry dates or times cannot be booked. Please select a future entry time." };
  }
  if (target.getTime() - now.getTime() > 48 * 60 * 60 * 1000) {
    return { valid: false, message: BOOKING_WINDOW_MESSAGE };
  }
  return { valid: true, target };
}

export function formatDateTime(value) {
  if (!value) return "Not recorded";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Not recorded";
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: BUSINESS_TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short"
  }).format(parsed);
}

export function localDateInput(date = new Date()) {
  const parts = karachiParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function localTimeInput(date = new Date(Date.now() + 30 * 60 * 1000)) {
  const parts = karachiParts(date);
  return `${parts.hour}:${parts.minute}`;
}

export function defaultEntryInput(date = new Date(Date.now() + 30 * 60 * 1000)) {
  const parts = karachiParts(date);
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}
