import express from "express";
import Complaint, { customerCategories, operatorCategories } from "../models/Complaint.js";
import ContactMessage from "../models/ContactMessage.js";
import Feedback from "../models/Feedback.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { requireFields, validateEmail } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import { normalizeCnic, normalizeVehicleNo } from "../utils/time.js";
import { maskCnic } from "../models/User.js";

const router = express.Router();

router.get(
  "/public",
  asyncHandler(async (req, res) => {
    const feedback = await Feedback.find({ approved: true }).sort({ createdAt: -1 }).limit(8);
    res.json({
      success: true,
      testimonials: feedback.map((item) => ({
        id: item._id.toString(),
        customerName: item.customerName,
        rating: item.rating,
        serviceCategory: item.serviceCategory,
        message: item.message,
        wouldRecommend: item.wouldRecommend,
        createdAt: item.createdAt
      }))
    });
  })
);

router.post(
  "/contact",
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["fullName", "email", "phone", "subject", "message"]);
    validateEmail(req.body.email);
    const contact = await ContactMessage.create({
      fullName: String(req.body.fullName).trim(),
      email: String(req.body.email).trim().toLowerCase(),
      phone: String(req.body.phone).trim(),
      subject: String(req.body.subject).trim(),
      message: String(req.body.message).trim()
    });
    res.status(201).json({
      success: true,
      message: "Your message has been sent successfully. The ParkEase team will contact you as soon as possible.",
      contactId: contact._id.toString()
    });
  })
);

router.use(protect);

router.post(
  "/complaints",
  restrictTo("user"),
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["customerName", "email", "phone", "category", "subject", "details"]);
    validateEmail(req.body.email);
    if (!customerCategories.includes(req.body.category)) throw new AppError("Select a valid complaint category.", 400);
    const cnic = normalizeCnic(req.body.cnic || req.user.cnic);
    const complaint = await Complaint.create({
      user: req.user._id,
      submittedByRole: "user",
      customerName: String(req.body.customerName).trim(),
      email: String(req.body.email).trim().toLowerCase(),
      phone: String(req.body.phone).trim(),
      cnic,
      bookingCode: String(req.body.bookingCode || "").trim().toUpperCase(),
      vehicleNo: normalizeVehicleNo(req.body.vehicleNo),
      category: req.body.category,
      subject: String(req.body.subject).trim(),
      details: String(req.body.details).trim()
    });
    res.status(201).json({
      success: true,
      message: "Your complaint has been submitted successfully. The ParkEase support team will review it and contact you as soon as possible.",
      complaint: {
        id: complaint._id.toString(),
        submittedByRole: complaint.submittedByRole,
        customerName: complaint.customerName,
        email: complaint.email,
        phone: complaint.phone,
        cnicMasked: maskCnic(cnic),
        bookingCode: complaint.bookingCode,
        vehicleNo: complaint.vehicleNo,
        category: complaint.category,
        subject: complaint.subject,
        details: complaint.details,
        status: complaint.status,
        adminResponse: complaint.adminResponse,
        createdAt: complaint.createdAt
      }
    });
  })
);

router.post(
  "/operator-complaints",
  restrictTo("operator", "admin"),
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["category", "subject", "details"]);
    if (!operatorCategories.includes(req.body.category)) throw new AppError("Select a valid operator complaint category.", 400);
    const complaint = await Complaint.create({
      user: req.user._id,
      submittedByRole: "operator",
      customerName: req.user.name,
      operatorId: req.user._id.toString(),
      email: req.user.email,
      phone: req.user.phone || "",
      category: req.body.category,
      subject: String(req.body.subject).trim(),
      details: String(req.body.details).trim()
    });
    res.status(201).json({
      success: true,
      message: "Your operational complaint has been submitted successfully. ParkEase management will review it as soon as possible.",
      complaint: {
        id: complaint._id.toString(),
        submittedByRole: complaint.submittedByRole,
        customerName: complaint.customerName,
        operatorId: complaint.operatorId,
        category: complaint.category,
        subject: complaint.subject,
        details: complaint.details,
        status: complaint.status,
        adminResponse: complaint.adminResponse,
        createdAt: complaint.createdAt
      }
    });
  })
);

router.get(
  "/complaints/my",
  asyncHandler(async (req, res) => {
    const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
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

router.post(
  "/feedback",
  restrictTo("user"),
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["customerName", "email", "rating", "serviceCategory", "message", "wouldRecommend"]);
    validateEmail(req.body.email);
    if (![true, false, "true", "false"].includes(req.body.wouldRecommend)) throw new AppError("Would you recommend ParkEase must be Yes or No.", 400);
    const feedback = await Feedback.create({
      user: req.user._id,
      customerName: String(req.body.customerName).trim(),
      email: String(req.body.email).trim().toLowerCase(),
      rating: Number(req.body.rating),
      serviceCategory: req.body.serviceCategory,
      message: String(req.body.message).trim(),
      wouldRecommend: req.body.wouldRecommend === true || req.body.wouldRecommend === "true"
    });
    res.status(201).json({
      success: true,
      message: "Thank you for your valuable feedback. Your response will help us improve the ParkEase experience.",
      feedback: {
        id: feedback._id.toString(),
        rating: feedback.rating,
        serviceCategory: feedback.serviceCategory,
        message: feedback.message,
        wouldRecommend: feedback.wouldRecommend,
        approved: feedback.approved,
        createdAt: feedback.createdAt
      }
    });
  })
);

export default router;
