import express from "express";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Slot from "../models/Slot.js";
import { BOOKING_STATUS, SLOT_STATUS } from "../constants/statuses.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { requireFields, validateMongoId } from "../middleware/validate.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { serializeBooking } from "../utils/serializers.js";
import { buildReceiptNo, calculateParkingBill, graceThreshold, normalizeCnic, normalizeVehicleNo, startOfBusinessDayUtc } from "../utils/time.js";
import { expireOverdueBookings } from "../services/bookingService.js";
import { getSettings } from "../services/settingsService.js";

const router = express.Router();
router.use(protect, restrictTo("operator", "admin"));

function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    const startOfDay = startOfBusinessDayUtc();
    const [totalSlots, availableSlots, reservedSlots, occupiedSlots, maintenanceSlots, unavailableSlots, activeCheckIns, completedToday, revenue] = await Promise.all([
      Slot.countDocuments(),
      Slot.countDocuments({ status: SLOT_STATUS.AVAILABLE }),
      Slot.countDocuments({ status: SLOT_STATUS.RESERVED }),
      Slot.countDocuments({ status: SLOT_STATUS.OCCUPIED }),
      Slot.countDocuments({ status: SLOT_STATUS.MAINTENANCE }),
      Slot.countDocuments({ status: SLOT_STATUS.UNAVAILABLE }),
      Booking.countDocuments({ status: BOOKING_STATUS.CHECKED_IN }),
      Booking.countDocuments({ status: BOOKING_STATUS.COMPLETED, completedAt: { $gte: startOfDay } }),
      Payment.aggregate([
        { $match: { status: "PAID", paidAt: { $gte: startOfDay } } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ])
    ]);
    res.json({
      success: true,
      stats: {
        totalSlots,
        availableSlots,
        reservedSlots,
        occupiedSlots,
        maintenanceSlots,
        unavailableSlots,
        maintenanceUnavailable: maintenanceSlots + unavailableSlots,
        activeCheckIns,
        completedToday,
        todayRevenue: revenue[0]?.total || 0
      }
    });
  })
);

router.get(
  "/search",
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    const q = String(req.query.q || "").trim();
    if (q.length < 2) throw new AppError("Enter at least 2 characters to search.", 400);

    const regex = new RegExp(escapeRegex(q), "i");
    const cnic = normalizeCnic(q);
    const vehicleNo = normalizeVehicleNo(q);
    const conditions = [{ bookingCode: regex }, { vehicleNo: regex }, { userName: regex }, { userEmail: regex }];
    if (cnic.length >= 5) conditions.push({ userCnic: new RegExp(escapeRegex(cnic), "i") });
    if (vehicleNo.length >= 3) conditions.push({ vehicleNo: new RegExp(escapeRegex(vehicleNo), "i") });

    const bookings = await Booking.find({ $or: conditions }).select("+userCnic").sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, bookings: bookings.map(serializeBooking) });
  })
);

router.get(
  "/occupied",
  asyncHandler(async (req, res) => {
    const bookings = await Booking.find({ status: BOOKING_STATUS.CHECKED_IN }).sort({ actualEntryAt: 1 });
    res.json({ success: true, bookings: bookings.map(serializeBooking) });
  })
);

router.get(
  "/transactions",
  asyncHandler(async (req, res) => {
    const payments = await Payment.find().populate("booking").populate("receivedBy", "name email role").sort({ paidAt: -1 }).limit(100);
    res.json({
      success: true,
      payments: payments.map((payment) => ({
        id: payment._id.toString(),
        receiptNo: payment.receiptNo,
        bookingId: payment.booking?._id?.toString(),
        bookingCode: payment.booking?.bookingCode,
        vehicleNo: payment.booking?.vehicleNo,
        userName: payment.booking?.userName,
        amount: payment.amount,
        method: payment.method,
        status: payment.status,
        paidAt: payment.paidAt,
        receivedBy: payment.receivedBy?.name || "ParkEase Operator"
      }))
    });
  })
);

router.patch(
  "/bookings/:id/check-in",
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "booking id");
    const settings = await getSettings();
    const now = new Date();
    const threshold = graceThreshold(now, settings.gracePeriodMinutes);

    // The query is intentionally atomic: expiration and check-in compete for the same CONFIRMED state.
    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        status: BOOKING_STATUS.CONFIRMED,
        scheduledEntryAt: { $gt: threshold }
      },
      {
        $set: {
          status: BOOKING_STATUS.CHECKED_IN,
          actualEntryAt: now,
          checkedInBy: req.user._id,
          notes: String(req.body.notes || "").trim()
        }
      },
      { new: true, runValidators: true }
    );

    if (!booking) {
      await expireOverdueBookings(now);
      const latest = await Booking.findById(req.params.id);
      if (!latest) throw new AppError("Booking record was not found.", 404);
      if (latest.status === BOOKING_STATUS.EXPIRED) throw new AppError(`This booking has expired because the customer did not check in within the ${settings.gracePeriodMinutes}-minute grace period.`, 409);
      if ([BOOKING_STATUS.CANCELLED, BOOKING_STATUS.COMPLETED].includes(latest.status)) throw new AppError(`A ${latest.status.toLowerCase()} booking cannot be checked in.`, 400);
      if (latest.status === BOOKING_STATUS.CHECKED_IN) throw new AppError("This vehicle has already been checked in.", 409);
      throw new AppError("This booking was updated by another operation. Refresh and try again.", 409);
    }

    const duplicateCheckIn = await Booking.exists({
      _id: { $ne: booking._id },
      vehicleNo: booking.vehicleNo,
      status: BOOKING_STATUS.CHECKED_IN
    });
    if (duplicateCheckIn) {
      await Booking.findOneAndUpdate(
        { _id: booking._id, status: BOOKING_STATUS.CHECKED_IN, actualEntryAt: now },
        { $set: { status: BOOKING_STATUS.CONFIRMED, actualEntryAt: null, checkedInBy: null } }
      );
      throw new AppError("This vehicle already has an active checked-in parking session.", 409);
    }

    const slot = await Slot.findOneAndUpdate(
      { _id: booking.slot, status: SLOT_STATUS.RESERVED },
      { $set: { status: SLOT_STATUS.OCCUPIED } },
      { new: true }
    );
    if (!slot) {
      await Booking.findOneAndUpdate(
        { _id: booking._id, status: BOOKING_STATUS.CHECKED_IN, actualEntryAt: now },
        { $set: { status: BOOKING_STATUS.CONFIRMED, actualEntryAt: null, checkedInBy: null } }
      );
      throw new AppError("The reserved parking slot is no longer ready for check-in. Contact an administrator.", 409);
    }

    res.json({ success: true, message: "Vehicle checked in successfully and the parking slot is now occupied.", booking: serializeBooking(booking) });
  })
);

router.get(
  "/bookings/:id/bill",
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "booking id");
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new AppError("Booking record was not found.", 404);
    if (booking.status !== BOOKING_STATUS.CHECKED_IN || !booking.actualEntryAt) throw new AppError("Billing is only available for a checked-in vehicle.", 400);
    const settings = await getSettings();
    const exitAt = new Date();
    const bill = calculateParkingBill(booking.actualEntryAt, exitAt, booking.hourlyRate, settings.billingIncrementMinutes);
    res.json({ success: true, booking: serializeBooking(booking), exitAt, bill, currency: settings.currency });
  })
);

router.post(
  "/bookings/:id/check-out",
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["paymentMethod"]);
    validateMongoId(req.params.id, "booking id");
    const current = await Booking.findById(req.params.id);
    if (!current) throw new AppError("Booking record was not found.", 404);
    if (current.status !== BOOKING_STATUS.CHECKED_IN || !current.actualEntryAt) throw new AppError("Only a checked-in parking session can be completed.", 400);

    const validMethods = ["Cash", "Card", "Easypaisa", "JazzCash", "Bank Transfer", "Other"];
    if (!validMethods.includes(req.body.paymentMethod)) throw new AppError("Select a valid payment method.", 400);
    if (!(await Slot.exists({ _id: current.slot }))) throw new AppError("The linked parking slot no longer exists. Contact an administrator before checkout.", 409);

    const settings = await getSettings();
    const exitAt = new Date();
    const bill = calculateParkingBill(current.actualEntryAt, exitAt, current.hourlyRate, settings.billingIncrementMinutes);
    const receiptNo = buildReceiptNo();

    const booking = await Booking.findOneAndUpdate(
      { _id: current._id, status: BOOKING_STATUS.CHECKED_IN },
      {
        $set: {
          status: BOOKING_STATUS.COMPLETED,
          actualExitAt: exitAt,
          billableMinutes: bill.billableMinutes,
          billableHours: bill.billableHours,
          finalAmount: bill.finalAmount,
          paymentStatus: "PAID",
          paymentMethod: req.body.paymentMethod,
          receiptNo,
          checkedOutBy: req.user._id,
          completedAt: exitAt
        }
      },
      { new: true, runValidators: true }
    );
    if (!booking) throw new AppError("This parking session was already checked out by another operator. Refresh the record.", 409);

    let payment;
    try {
      payment = await Payment.create({
        receiptNo,
        booking: booking._id,
        user: booking.user,
        receivedBy: req.user._id,
        amount: bill.finalAmount,
        method: req.body.paymentMethod,
        status: "PAID",
        paidAt: exitAt,
        notes: String(req.body.notes || "").trim()
      });
    } catch (error) {
      await Booking.findOneAndUpdate(
        { _id: booking._id, status: BOOKING_STATUS.COMPLETED, receiptNo },
        { $set: { status: BOOKING_STATUS.CHECKED_IN, actualExitAt: null, billableMinutes: 0, billableHours: 0, finalAmount: 0, paymentStatus: "UNPAID", paymentMethod: "", receiptNo: "", checkedOutBy: null, completedAt: null } }
      );
      throw error;
    }

    await Slot.findByIdAndUpdate(booking.slot, { status: SLOT_STATUS.AVAILABLE });
    res.json({
      success: true,
      message: "Payment received, checkout completed, and the parking slot is available again.",
      booking: serializeBooking(booking),
      receipt: {
        receiptNo,
        companyName: settings.businessName,
        customerName: booking.userName,
        actualEntryAt: booking.actualEntryAt,
        actualExitAt: booking.actualExitAt,
        finalAmount: booking.finalAmount,
        currency: settings.currency,
        paidAt: payment.paidAt
      }
    });
  })
);

router.get(
  "/bookings/:id/receipt",
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "booking id");
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new AppError("Booking record was not found.", 404);
    if (booking.status !== BOOKING_STATUS.COMPLETED || !booking.receiptNo) throw new AppError("Receipt is not available until checkout is completed.", 400);
    const settings = await getSettings();
    res.json({
      success: true,
      receipt: {
        receiptNo: booking.receiptNo,
        companyName: settings.businessName,
        customerName: booking.userName,
        actualEntryAt: booking.actualEntryAt,
        actualExitAt: booking.actualExitAt,
        finalAmount: booking.finalAmount,
        currency: settings.currency
      }
    });
  })
);

export default router;
