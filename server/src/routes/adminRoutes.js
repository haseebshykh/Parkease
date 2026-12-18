import express from "express";
import Booking from "../models/Booking.js";
import Complaint from "../models/Complaint.js";
import ContactMessage from "../models/ContactMessage.js";
import Feedback from "../models/Feedback.js";
import Payment from "../models/Payment.js";
import Slot from "../models/Slot.js";
import SystemSetting from "../models/SystemSetting.js";
import User from "../models/User.js";
import { ACTIVE_BOOKING_STATUSES, BOOKING_STATUS, SLOT_STATUS } from "../constants/statuses.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { requireFields, validateEmail, validateMongoId } from "../middleware/validate.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";
import { serializeBooking, serializeUser } from "../utils/serializers.js";
import { normalizeCnic, startOfBusinessDayUtc } from "../utils/time.js";
import { seedDatabase } from "../seed/seedDatabase.js";
import { expireOverdueBookings } from "../services/bookingService.js";
import { getSettings } from "../services/settingsService.js";

const router = express.Router();
router.use(protect, restrictTo("admin"));

router.get(
  "/users",
  asyncHandler(async (req, res) => {
    const users = await User.find().select("+cnic").sort({ createdAt: -1 });
    res.json({ success: true, users: users.map(serializeUser) });
  })
);

router.patch(
  "/users/:id/status",
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "user id");
    const nextStatus = req.body.status;
    if (!["active", "blocked"].includes(nextStatus)) {
      throw new AppError("Status must be active or blocked.", 400);
    }
    if (req.params.id === req.user._id.toString()) {
      throw new AppError("You cannot block your own admin account.", 400);
    }
    const user = await User.findByIdAndUpdate(req.params.id, { status: nextStatus }, { new: true, runValidators: true }).select("+cnic");
    if (!user) throw new AppError("User was not found.", 404);
    res.json({ success: true, user: serializeUser(user) });
  })
);

router.delete(
  "/users/:id",
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "user id");
    if (req.params.id === req.user._id.toString()) {
      throw new AppError("You cannot delete your own admin account.", 400);
    }
    const hasActiveBooking = await Booking.exists({ user: req.params.id, status: { $in: ACTIVE_BOOKING_STATUSES } });
    if (hasActiveBooking) {
      throw new AppError("This user has an active reservation or checked-in vehicle. Complete it before deleting the user.", 400);
    }
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError("User was not found.", 404);
    await user.deleteOne();
    res.json({ success: true, message: "User deleted successfully. Historical bookings were preserved for reporting." });
  })
);

router.get(
  "/operators",
  asyncHandler(async (req, res) => {
    const operators = await User.find({ role: "operator" }).select("+cnic").sort({ createdAt: -1 });
    res.json({ success: true, operators: operators.map(serializeUser) });
  })
);

router.post(
  "/operators",
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["name", "email", "cnic", "password"]);
    validateEmail(req.body.email);
    const cnic = normalizeCnic(req.body.cnic);
    if (!/^\d{13}$/.test(cnic)) throw new AppError("CNIC must contain exactly 13 digits.", 400);
    const operator = await User.create({
      name: String(req.body.name).trim(),
      email: String(req.body.email).trim().toLowerCase(),
      cnic,
      phone: String(req.body.phone || "").trim(),
      password: String(req.body.password),
      role: "operator",
      status: "active",
      createdBy: req.user._id
    });
    const hydrated = await User.findById(operator._id).select("+cnic");
    res.status(201).json({ success: true, message: "Operator account created successfully.", operator: serializeUser(hydrated) });
  })
);

router.get(
  "/stats",
  asyncHandler(async (req, res) => {
    await expireOverdueBookings();
    const startOfDay = startOfBusinessDayUtc();
    const [
      totalSlots,
      availableSlots,
      reservedSlots,
      occupiedSlots,
      maintenanceSlots,
      unavailableSlots,
      totalBookings,
      reservedBookings,
      checkedInBookings,
      completedBookings,
      cancelledBookings,
      noShowBookings,
      totalUsers,
      totalOperators,
      todayBookings,
      pendingComplaints,
      newFeedback,
      todayRevenueAgg
    ] = await Promise.all([
      Slot.countDocuments(),
      Slot.countDocuments({ status: SLOT_STATUS.AVAILABLE }),
      Slot.countDocuments({ status: SLOT_STATUS.RESERVED }),
      Slot.countDocuments({ status: SLOT_STATUS.OCCUPIED }),
      Slot.countDocuments({ status: SLOT_STATUS.MAINTENANCE }),
      Slot.countDocuments({ status: SLOT_STATUS.UNAVAILABLE }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: BOOKING_STATUS.CONFIRMED }),
      Booking.countDocuments({ status: BOOKING_STATUS.CHECKED_IN }),
      Booking.countDocuments({ status: BOOKING_STATUS.COMPLETED }),
      Booking.countDocuments({ status: BOOKING_STATUS.CANCELLED }),
      Booking.countDocuments({ status: BOOKING_STATUS.EXPIRED }),
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "operator" }),
      Booking.countDocuments({ createdAt: { $gte: startOfDay } }),
      Complaint.countDocuments({ status: { $in: ["New", "Under Review", "In Progress"] } }),
      Feedback.countDocuments({ approved: false }),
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
        totalBookings,
        reservedBookings,
        checkedInBookings,
        activeBookings: reservedBookings + checkedInBookings,
        completedBookings,
        cancelledBookings,
        expiredBookings: noShowBookings,
        noShowBookings,
        totalUsers,
        totalOperators,
        todayBookings,
        todayRevenue: todayRevenueAgg[0]?.total || 0,
        pendingComplaints,
        newFeedback
      }
    });
  })
);

router.get(
  "/complaints",
  asyncHandler(async (req, res) => {
    const query = req.query.status && req.query.status !== "all" ? { status: req.query.status } : {};
    const complaints = await Complaint.find(query).select("+cnic").sort({ createdAt: -1 });
    res.json({
      success: true,
      complaints: complaints.map((item) => ({
        id: item._id.toString(),
        submittedByRole: item.submittedByRole,
        customerName: item.customerName,
        operatorId: item.operatorId,
        email: item.email,
        phone: item.phone,
        bookingCode: item.bookingCode,
        vehicleNo: item.vehicleNo,
        category: item.category,
        subject: item.subject,
        details: item.details,
        status: item.status,
        adminResponse: item.adminResponse,
        respondedAt: item.respondedAt,
        createdAt: item.createdAt
      }))
    });
  })
);

router.patch(
  "/complaints/:id",
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "complaint id");
    const allowedStatuses = ["New", "Under Review", "In Progress", "Resolved", "Rejected", "Closed"];
    if (req.body.status && !allowedStatuses.includes(req.body.status)) throw new AppError("Invalid complaint status.", 400);
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) throw new AppError("Complaint was not found.", 404);
    if (req.body.status) complaint.status = req.body.status;
    if (req.body.adminResponse !== undefined) complaint.adminResponse = String(req.body.adminResponse).trim();
    complaint.respondedBy = req.user._id;
    complaint.respondedAt = new Date();
    await complaint.save();
    res.json({ success: true, message: "Complaint updated successfully.", complaint: { id: complaint._id.toString(), status: complaint.status, adminResponse: complaint.adminResponse, respondedAt: complaint.respondedAt } });
  })
);

router.get(
  "/feedback",
  asyncHandler(async (req, res) => {
    const feedback = await Feedback.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      feedback: feedback.map((item) => ({
        id: item._id.toString(),
        submittedByRole: item.submittedByRole,
        customerName: item.customerName,
        operatorId: item.operatorId,
        email: item.email,
        rating: item.rating,
        serviceCategory: item.serviceCategory,
        message: item.message,
        wouldRecommend: item.wouldRecommend,
        approved: item.approved,
        adminNote: item.adminNote,
        createdAt: item.createdAt
      }))
    });
  })
);

router.patch(
  "/feedback/:id",
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "feedback id");
    const item = await Feedback.findById(req.params.id);
    if (!item) throw new AppError("Feedback was not found.", 404);
    if (req.body.approved !== undefined) {
      if (![true, false, "true", "false"].includes(req.body.approved)) throw new AppError("Approved must be true or false.", 400);
      item.approved = req.body.approved === true || req.body.approved === "true";
    }
    if (req.body.adminNote !== undefined) item.adminNote = String(req.body.adminNote).trim();
    await item.save();
    res.json({ success: true, message: "Feedback updated successfully.", feedback: { id: item._id.toString(), approved: item.approved, adminNote: item.adminNote } });
  })
);

router.get(
  "/contacts",
  asyncHandler(async (req, res) => {
    const contacts = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, contacts: contacts.map((item) => ({ ...item.toObject(), id: item._id.toString(), _id: undefined, __v: undefined })) });
  })
);

router.patch(
  "/contacts/:id",
  asyncHandler(async (req, res) => {
    validateMongoId(req.params.id, "contact message id");
    const allowedStatuses = ["New", "Read", "Replied", "Closed"];
    if (req.body.status && !allowedStatuses.includes(req.body.status)) throw new AppError("Invalid contact-message status.", 400);
    const contact = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { ...(req.body.status && { status: req.body.status }), ...(req.body.adminNote !== undefined && { adminNote: String(req.body.adminNote).trim() }) },
      { new: true, runValidators: true }
    );
    if (!contact) throw new AppError("Contact message was not found.", 404);
    res.json({ success: true, message: "Contact message updated successfully.", contact: { id: contact._id.toString(), status: contact.status, adminNote: contact.adminNote } });
  })
);

router.get(
  "/payments",
  asyncHandler(async (req, res) => {
    const payments = await Payment.find().populate("booking", "bookingCode vehicleNo userName slotCode").populate("receivedBy", "name").sort({ paidAt: -1 });
    res.json({
      success: true,
      payments: payments.map((payment) => ({
        id: payment._id.toString(),
        receiptNo: payment.receiptNo,
        bookingCode: payment.booking?.bookingCode,
        vehicleNo: payment.booking?.vehicleNo,
        userName: payment.booking?.userName,
        slotCode: payment.booking?.slotCode,
        amount: payment.amount,
        method: payment.method,
        status: payment.status,
        paidAt: payment.paidAt,
        receivedBy: payment.receivedBy?.name || "ParkEase Operator"
      }))
    });
  })
);

router.get(
  "/settings",
  asyncHandler(async (req, res) => {
    const settings = await getSettings();
    res.json({ success: true, settings: settings.toJSON() });
  })
);

router.patch(
  "/settings",
  asyncHandler(async (req, res) => {
    const allowed = ["businessName", "locationName", "bookingWindowHours", "billingIncrementMinutes", "contactEmail", "contactPhone", "currency", "mission"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const settings = await SystemSetting.findOneAndUpdate({ key: "default" }, { $set: updates, $setOnInsert: { key: "default" } }, { new: true, upsert: true, runValidators: true });
    res.json({ success: true, message: "System settings updated successfully.", settings: settings.toJSON() });
  })
);

router.get(
  "/reports/summary",
  asyncHandler(async (req, res) => {
    const [revenueByMethod, bookingsByStatus, revenueByDay] = await Promise.all([
      Payment.aggregate([{ $match: { status: "PAID" } }, { $group: { _id: "$method", total: { $sum: "$amount" }, count: { $sum: 1 } } }, { $sort: { total: -1 } }]),
      Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Payment.aggregate([
        { $match: { status: "PAID" } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt" } }, total: { $sum: "$amount" }, count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
        { $limit: 30 }
      ])
    ]);
    res.json({ success: true, report: { revenueByMethod, bookingsByStatus, revenueByDay } });
  })
);

router.post(
  "/reset-demo",
  asyncHandler(async (req, res) => {
    const result = await seedDatabase({ force: true });
    const admin = result.users.find((user) => user.email === "admin@parkease.com");
    const hydratedAdmin = await User.findById(admin._id).select("+cnic");
    const token = signToken(admin);
    const users = await User.find().select("+cnic").sort({ createdAt: -1 });
    const slots = await Slot.find().sort({ code: 1 });
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      token,
      user: serializeUser(hydratedAdmin),
      users: users.map(serializeUser),
      slots: slots.map((slot) => slot.toJSON()),
      bookings: bookings.map(serializeBooking)
    });
  })
);

export default router;
