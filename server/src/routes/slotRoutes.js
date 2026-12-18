import express from "express";
import Booking from "../models/Booking.js";
import Slot from "../models/Slot.js";
import { ACTIVE_BOOKING_STATUSES, BOOKING_STATUS, SLOT_STATUS } from "../constants/statuses.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { requireFields, validateMongoId } from "../middleware/validate.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { expireOverdueBookings } from "../services/bookingService.js";

const router = express.Router();

function formatSlotPayload(body) {
  requireFields(body, ["code", "zone", "floor", "type", "pricePerHour", "status"]);
  const pricePerHour = Number(body.pricePerHour);
  if (!Number.isFinite(pricePerHour) || pricePerHour < 0) throw new AppError("Price per hour must be a valid non-negative number.", 400);
  const status = String(body.status || "").toUpperCase();
  if (!Object.values(SLOT_STATUS).includes(status)) throw new AppError("Select a valid parking slot status.", 400);
  return {
    code: String(body.code).trim().toUpperCase(),
    locationName: String(body.locationName || "ParkEase Main Plaza").trim(),
    zone: String(body.zone).trim(),
    floor: String(body.floor).trim(),
    type: body.type,
    pricePerHour,
    status,
    description: String(body.description || "").trim()
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    const query = {};
    if (req.query.location) query.locationName = req.query.location;
    if (req.query.status && req.query.status !== "all") query.status = String(req.query.status).toUpperCase();
    if (req.query.type && req.query.type !== "all") query.type = req.query.type;
    const slots = await Slot.find(query).sort({ locationName: 1, code: 1 });
    res.json({ success: true, slots: slots.map((slot) => slot.toJSON()) });
  })
);

router.post(
  "/",
  protect,
  restrictTo("admin"),
  asyncHandler(async (req, res) => {
    const slot = await Slot.create(formatSlotPayload(req.body));
    res.status(201).json({ success: true, slot: slot.toJSON() });
  })
);

router.put(
  "/:id",
  protect,
  restrictTo("admin"),
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "slot id");
    const slot = await Slot.findById(req.params.id);
    if (!slot) throw new AppError("Parking slot was not found.", 404);
    const payload = formatSlotPayload(req.body);
    const duplicate = await Slot.findOne({ code: payload.code, _id: { $ne: slot._id } });
    if (duplicate) throw new AppError("Another parking slot with this code already exists.", 409);

    const activeBooking = await Booking.findOne({ slot: slot._id, status: { $in: ACTIVE_BOOKING_STATUSES } });
    if (activeBooking) {
      const requiredStatus = activeBooking.status === BOOKING_STATUS.CHECKED_IN ? SLOT_STATUS.OCCUPIED : SLOT_STATUS.RESERVED;
      if (payload.status !== requiredStatus) {
        throw new AppError(`This slot has a ${activeBooking.status.toLowerCase()} booking, so its status must remain ${requiredStatus}.`, 400);
      }
    }

    Object.assign(slot, payload);
    await slot.save();
    res.json({ success: true, slot: slot.toJSON() });
  })
);

router.delete(
  "/:id",
  protect,
  restrictTo("admin"),
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "slot id");
    const slot = await Slot.findById(req.params.id);
    if (!slot) throw new AppError("Parking slot was not found.", 404);
    const hasBlockingBooking = await Booking.exists({ slot: slot._id, status: { $in: ACTIVE_BOOKING_STATUSES } });
    if (hasBlockingBooking) throw new AppError("This slot cannot be removed because it has an active reservation or checked-in vehicle.", 400);
    await slot.deleteOne();
    res.json({ success: true, message: "Slot removed successfully." });
  })
);

export default router;
