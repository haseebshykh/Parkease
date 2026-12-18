import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateParkingBill,
  graceThreshold,
  isExpiredAt,
  isValidDateText,
  isValidTimeText,
  parseFixedOffsetDateTime,
  validateBookingWindow
} from "../src/utils/timeCore.js";

const KARACHI_OFFSET_MINUTES = 300;

// The application stores booking timestamps as UTC instants while accepting
// date/time input in the configured Asia/Karachi business timezone.
test("Asia/Karachi entry text is converted to the expected UTC instant", () => {
  const value = parseFixedOffsetDateTime("2026-07-25", "22:20", KARACHI_OFFSET_MINUTES);
  assert.equal(value.toISOString(), "2026-07-25T17:20:00.000Z");
});

test("invalid calendar dates and times are rejected", () => {
  assert.equal(isValidDateText("2026-02-29"), false);
  assert.equal(isValidDateText("2024-02-29"), true);
  assert.equal(isValidTimeText("24:00"), false);
  assert.equal(isValidTimeText("23:59"), true);
  assert.equal(parseFixedOffsetDateTime("2026-02-30", "10:00", KARACHI_OFFSET_MINUTES), null);
});

test("check-in at the reserved time remains valid", () => {
  const scheduled = new Date("2026-07-25T17:20:00.000Z");
  const now = new Date("2026-07-25T17:20:00.000Z");
  assert.equal(isExpiredAt(scheduled, now, 5), false);
});

test("check-in at four minutes remains inside the grace period", () => {
  const scheduled = new Date("2026-07-25T17:20:00.000Z");
  const now = new Date("2026-07-25T17:24:00.000Z");
  assert.equal(isExpiredAt(scheduled, now, 5), false);
});

test("booking expires exactly five minutes after reserved entry", () => {
  const scheduled = new Date("2026-07-25T17:20:00.000Z");
  const now = new Date("2026-07-25T17:25:00.000Z");
  assert.equal(isExpiredAt(scheduled, now, 5), true);
});

test("grace threshold is calculated from the current server time", () => {
  const now = new Date("2026-07-25T17:25:00.000Z");
  assert.equal(graceThreshold(now, 5).toISOString(), "2026-07-25T17:20:00.000Z");
});

test("past bookings and invalid booking timestamps are rejected", () => {
  const now = new Date("2026-07-25T10:00:00.000Z");
  assert.equal(validateBookingWindow(new Date("2026-07-25T09:59:00.000Z"), 48, now).reason, "PAST");
  assert.equal(validateBookingWindow("not-a-date", 48, now).reason, "INVALID");
});

test("exactly 48 hours is accepted and 48 hours plus one minute is rejected", () => {
  const now = new Date("2026-07-25T10:00:00.000Z");
  assert.equal(validateBookingWindow(new Date("2026-07-27T10:00:00.000Z"), 48, now).valid, true);
  assert.equal(validateBookingWindow(new Date("2026-07-27T10:01:00.000Z"), 48, now).reason, "TOO_EARLY");
});

test("zero-minute stays are billed for the minimum one minute", () => {
  const bill = calculateParkingBill("2026-07-25T10:00:00.000Z", "2026-07-25T10:00:00.000Z", 60, 1);
  assert.deepEqual(bill, { rawMinutes: 1, billableMinutes: 1, billableHours: 0.0167, finalAmount: 1 });
});

test("actual-time billing uses server timestamps and hourly rate", () => {
  const bill = calculateParkingBill("2026-07-25T10:00:00.000Z", "2026-07-25T11:30:00.000Z", 80, 1);
  assert.deepEqual(bill, { rawMinutes: 90, billableMinutes: 90, billableHours: 1.5, finalAmount: 120 });
});

test("billing rounds up to the configured billing increment", () => {
  const bill = calculateParkingBill("2026-07-25T10:00:00.000Z", "2026-07-25T10:31:00.000Z", 120, 15);
  assert.deepEqual(bill, { rawMinutes: 31, billableMinutes: 45, billableHours: 0.75, finalAmount: 90 });
});
