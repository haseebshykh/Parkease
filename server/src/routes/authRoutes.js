import express from "express";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";
import { requireFields, validateEmail } from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import { normalizeCnic } from "../utils/time.js";
import { serializeUser } from "../utils/serializers.js";

const router = express.Router();

function validatePassword(password) {
  const value = String(password || "");
  if (value.length < 6 || !/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    throw new AppError("Password must be at least 6 characters and include both a letter and a number.", 400);
  }
  return value;
}

function sendAuthResponse(res, user, statusCode = 200) {
  const token = signToken(user);
  res.status(statusCode).json({ success: true, token, user: serializeUser(user) });
}

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["name", "email", "cnic", "password"]);
    validateEmail(req.body.email);
    const password = validatePassword(req.body.password);
    const cnic = normalizeCnic(req.body.cnic);
    if (!/^\d{13}$/.test(cnic)) throw new AppError("CNIC must contain exactly 13 digits.", 400);

    const user = await User.create({
      name: String(req.body.name).trim(),
      email: String(req.body.email).trim().toLowerCase(),
      cnic,
      password,
      role: "user",
      status: "active"
    });
    sendAuthResponse(res, user, 201);
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["email", "password"]);
    validateEmail(req.body.email);
    const user = await User.findOne({ email: String(req.body.email).trim().toLowerCase() }).select("+password +cnic");
    if (!user || !(await user.comparePassword(req.body.password))) throw new AppError("Invalid email or password.", 401);
    if (user.status === "blocked") throw new AppError("Your account is blocked. Please contact the ParkEase support team.", 403);
    sendAuthResponse(res, user);
  })
);

router.get(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    res.json({ success: true, user: serializeUser(req.user) });
  })
);

router.patch(
  "/change-password",
  protect,
  asyncHandler(async (req, res) => {
    requireFields(req.body, ["currentPassword", "newPassword", "confirmPassword"]);
    const newPassword = validatePassword(req.body.newPassword);
    if (newPassword !== String(req.body.confirmPassword)) throw new AppError("New password and confirmation do not match.", 400);

    const user = await User.findById(req.user._id).select("+password +cnic");
    if (!user || !(await user.comparePassword(req.body.currentPassword))) throw new AppError("The current password is incorrect.", 400);
    if (await user.comparePassword(newPassword)) throw new AppError("The new password must be different from the current password.", 400);

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: "Your password has been changed successfully." });
  })
);

export default router;
