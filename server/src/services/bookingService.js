import Booking from "../models/Booking.js";
import Slot from "../models/Slot.js";
import SystemSetting from "../models/SystemSetting.js";
import { ACTIVE_BOOKING_STATUSES, BOOKING_STATUS, SLOT_STATUS } from "../constants/statuses.js";
import { graceThreshold } from "../utils/time.js";
import { getSettings } from "./settingsService.js";

export const EXPIRATION_REASON = "The customer did not check in within five minutes of the reserved entry time.";

// Conditional updates ensure check-in and the expiry sweep cannot both claim the same booking.
export async function expireOverdueBookings(now = new Date()) {
  const settings = await getSettings();
  const threshold = graceThreshold(now, settings.gracePeriodMinutes);
  const overdueIds = await Booking.find({
    status: BOOKING_STATUS.CONFIRMED,
    scheduledEntryAt: { $lte: threshold }
  }).distinct("_id");

  let expiredCount = 0;
  for (const bookingId of overdueIds) {
    const expired = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        status: BOOKING_STATUS.CONFIRMED,
        scheduledEntryAt: { $lte: threshold }
      },
      {
        $set: {
          status: BOOKING_STATUS.EXPIRED,
          expiredAt: now,
          expirationReason: `The customer did not check in within ${settings.gracePeriodMinutes} minutes of the reserved entry time.`
        }
      },
      { new: true }
    );

    if (!expired) continue;
    expiredCount += 1;
    await releaseSlot(expired.slot);
  }
  return expiredCount;
}

// Do not free a slot while another active booking still references it.
export async function releaseSlot(slotId) {
  const hasBlockingBooking = await Booking.exists({ slot: slotId, status: { $in: ACTIVE_BOOKING_STATUSES } });
  if (!hasBlockingBooking) {
    await Slot.findByIdAndUpdate(slotId, { status: SLOT_STATUS.AVAILABLE });
  }
}

export async function migrateLegacyParkingStatuses() {
  await Promise.all([
    Booking.updateMany({ status: "RESERVED" }, { $set: { status: BOOKING_STATUS.CONFIRMED } }),
    Booking.updateMany({ status: "NO_SHOW" }, { $set: { status: BOOKING_STATUS.EXPIRED, expirationReason: EXPIRATION_REASON } }),
    Slot.updateMany({ status: "available" }, { $set: { status: SLOT_STATUS.AVAILABLE } }),
    Slot.updateMany({ status: "reserved" }, { $set: { status: SLOT_STATUS.RESERVED } }),
    Slot.updateMany({ status: "occupied" }, { $set: { status: SLOT_STATUS.OCCUPIED } }),
    Slot.updateMany({ status: "maintenance" }, { $set: { status: SLOT_STATUS.MAINTENANCE } }),
    Slot.updateMany({ status: "unavailable" }, { $set: { status: SLOT_STATUS.UNAVAILABLE } }),
    SystemSetting.updateMany({}, { $set: { gracePeriodMinutes: 5, timeZone: "Asia/Karachi" } })
  ]);
}
