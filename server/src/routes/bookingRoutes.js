import express from "express";
import Booking from "../models/Booking.js";
import Slot from "../models/Slot.js";
import { ACTIVE_BOOKING_STATUSES, BOOKING_STATUS, SLOT_STATUS } from "../constants/statuses.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { requireFields, validateMongoId } from "../middleware/validate.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { serializeBooking } from "../utils/serializers.js";
import { normalizeVehicleNo, parseBusinessDateTime, validateBookingWindow } from "../utils/time.js";
import { expireOverdueBookings, releaseSlot } from "../services/bookingService.js";
import { getSettings } from "../services/settingsService.js";

const router = express.Router();
const bookingWindowMessage =
  "You are trying to book the parking slot too early. Our system only allows bookings within the next 48 hours. Please select an entry date and time within the next two days.";

router.post(
  "/",
  protect,
  restrictTo("user", "admin"),
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    const entryDate = req.body.entryDate || req.body.date;
    const entryTime = req.body.entryTime || req.body.startTime;
    requireFields({ ...req.body, entryDate, entryTime }, ["slotId", "vehicleNo", "vehicleType", "entryDate", "entryTime"]);
    validateMongoId(req.body.slotId, "slot id");

    const scheduledEntryAt = parseBusinessDateTime(entryDate, entryTime);
    if (!scheduledEntryAt) throw new AppError("Use a valid entry date (YYYY-MM-DD) and time (HH:MM).", 400);

    const settings = await getSettings();
    const windowCheck = validateBookingWindow(scheduledEntryAt, settings.bookingWindowHours);
    if (!windowCheck.valid && windowCheck.reason === "PAST") {
      throw new AppError("Past entry dates or times cannot be booked. Please select a future entry time.", 400);
    }
    if (!windowCheck.valid && windowCheck.reason === "TOO_EARLY") throw new AppError(bookingWindowMessage, 400);

    const vehicleNo = normalizeVehicleNo(req.body.vehicleNo);
    if (vehicleNo.length < 3) throw new AppError("Please provide a valid vehicle registration number.", 400);

    const vehicleType = String(req.body.vehicleType || "").trim();
    const supportedVehicleTypes = ["Car", "Bike", "Motorbike", "Van", "EV", "Accessible", "Other"];
    if (!supportedVehicleTypes.includes(vehicleType)) throw new AppError("Select a valid vehicle type.", 400);

    const requestedSlot = await Slot.findById(req.body.slotId);
    if (!requestedSlot) throw new AppError("The selected parking slot was not found.", 404);
    if (requestedSlot.status !== SLOT_STATUS.AVAILABLE) {
      throw new AppError("This slot is no longer available for booking. Please select another slot.", 409);
    }

    const compatibleSlotTypes = vehicleType === "Bike" || vehicleType === "Motorbike" ? ["Bike", "Motorbike"] : [vehicleType];
    if (!compatibleSlotTypes.includes(requestedSlot.type)) {
      throw new AppError(`Slot ${requestedSlot.code} is reserved for ${requestedSlot.type} vehicles. Please select a compatible slot.`, 400);
    }

    const duplicateVehicle = await Booking.exists({ vehicleNo, status: { $in: ACTIVE_BOOKING_STATUSES } });
    if (duplicateVehicle) throw new AppError("This vehicle already has an active reservation or checked-in parking session.", 409);

    const slot = await Slot.findOneAndUpdate(
      { _id: req.body.slotId, status: SLOT_STATUS.AVAILABLE, type: { $in: compatibleSlotTypes } },
      { status: SLOT_STATUS.RESERVED },
      { new: true }
    );
    if (!slot) throw new AppError("This slot is no longer available for booking. Please select another slot.", 409);

    try {
      const booking = await Booking.create({
        user: req.user._id,
        slot: slot._id,
        userName: req.user.name,
        userEmail: req.user.email,
        userCnic: req.user.cnic,
        slotCode: slot.code,
        locationName: slot.locationName,
        vehicleNo,
        vehicleType,
        vehicleMake: String(req.body.vehicleMake || "").trim(),
        vehicleModel: String(req.body.vehicleModel || "").trim(),
        vehicleColor: String(req.body.vehicleColor || "").trim(),
        entryDate,
        entryTime,
        scheduledEntryAt,
        hourlyRate: slot.pricePerHour,
        status: BOOKING_STATUS.CONFIRMED
      });
      res.status(201).json({
        success: true,
        message: "Parking slot reserved successfully. Final billing will be based on actual entry and exit times.",
        booking: serializeBooking(booking)
      });
    } catch (error) {
      await Slot.findByIdAndUpdate(slot._id, { status: SLOT_STATUS.AVAILABLE });
      throw error;
    }
  })
);

router.get(
  "/my",
  protect,
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    const bookings = await Booking.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, bookings: bookings.map(serializeBooking) });
  })
);

router.get(
  "/",
  protect,
  restrictTo("admin", "operator"),
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    const query = req.query.status && req.query.status !== "all" ? { status: req.query.status } : {};
    const bookings = await Booking.find(query).sort({ createdAt: -1 });
    res.json({ success: true, bookings: bookings.map(serializeBooking) });
  })
);

router.patch(
  "/:id/cancel",
  protect,
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    validateMongoId(req.params.id, "booking id");
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new AppError("Booking record was not found.", 404);

    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") throw new AppError("You can only cancel your own booking.", 403);
    if (booking.status !== BOOKING_STATUS.CONFIRMED) {
      throw new AppError("Only confirmed bookings can be cancelled. Checked-in parking must be completed by an operator.", 400);
    }

    const cancelled = await Booking.findOneAndUpdate(
      { _id: booking._id, status: BOOKING_STATUS.CONFIRMED },
      { $set: { status: BOOKING_STATUS.CANCELLED, cancelledAt: new Date() } },
      { new: true }
    );
    if (!cancelled) throw new AppError("This booking was already updated. Refresh and try again.", 409);
    await releaseSlot(cancelled.slot);
    res.json({ success: true, message: "Booking cancelled and parking slot released.", booking: serializeBooking(cancelled) });
  })
);

router.get(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    validateMongoId(req.params.id, "booking id");
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new AppError("Booking record was not found.", 404);
    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && !["admin", "operator"].includes(req.user.role)) throw new AppError("You do not have permission to view this booking.", 403);
    res.json({ success: true, booking: serializeBooking(booking) });
  })
);

export default router;
