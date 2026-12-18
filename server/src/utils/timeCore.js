function pad(value) {
  return String(value).padStart(2, "0");
}

export { pad };

export function isValidDateText(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

export function isValidTimeText(value) {
  const match = /^(\d{2}):(\d{2})$/.exec(String(value || ""));
  if (!match) return false;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

// Convert a validated business-local date/time into a UTC Date for consistent database storage.
export function parseFixedOffsetDateTime(dateText, timeText, utcOffsetMinutes = 0) {
  if (!isValidDateText(dateText) || !isValidTimeText(timeText)) return null;
  const [year, month, day] = String(dateText).split("-").map(Number);
  const [hour, minute] = String(timeText).split(":").map(Number);
  const utcMs = Date.UTC(year, month - 1, day, hour, minute) - Number(utcOffsetMinutes) * 60 * 1000;
  return new Date(utcMs);
}

// Keep booking-window rules in one pure function so routes and automated tests use identical boundaries.
export function validateBookingWindow(scheduledEntryAt, bookingWindowHours, now = new Date()) {
  const target = new Date(scheduledEntryAt);
  const differenceMs = target.getTime() - new Date(now).getTime();
  if (!Number.isFinite(target.getTime())) return { valid: false, reason: "INVALID" };
  if (differenceMs < 0) return { valid: false, reason: "PAST" };
  const maxMs = Number(bookingWindowHours) * 60 * 60 * 1000;
  if (differenceMs > maxMs) return { valid: false, reason: "TOO_EARLY" };
  return { valid: true, minutesUntil: Math.ceil(differenceMs / 60000) };
}

export function graceThreshold(now, gracePeriodMinutes) {
  return new Date(new Date(now).getTime() - Number(gracePeriodMinutes) * 60 * 1000);
}

// A booking expires at the exact grace-period boundary, not one millisecond after it.
export function isExpiredAt(scheduledEntryAt, now, gracePeriodMinutes) {
  const scheduled = new Date(scheduledEntryAt);
  if (!Number.isFinite(scheduled.getTime())) return false;
  return scheduled.getTime() <= graceThreshold(now, gracePeriodMinutes).getTime();
}

// Billing uses actual server-recorded entry/exit timestamps rather than the scheduled reservation time.
export function calculateParkingBill(actualEntryAt, actualExitAt, hourlyRate, incrementMinutes = 1) {
  const start = new Date(actualEntryAt);
  const end = new Date(actualExitAt);
  const rawMinutes = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 60000));
  const increment = Math.max(1, Number(incrementMinutes) || 1);
  const billableMinutes = Math.ceil(rawMinutes / increment) * increment;
  const billableHours = Number((billableMinutes / 60).toFixed(4));
  const finalAmount = Number((billableHours * Number(hourlyRate || 0)).toFixed(2));
  return { rawMinutes, billableMinutes, billableHours, finalAmount };
}
