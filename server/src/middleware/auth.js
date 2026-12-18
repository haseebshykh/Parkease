import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (!token) {
    throw new AppError("You must login first.", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError("Your session is invalid or expired. Please login again.", 401);
  }

  const user = await User.findById(decoded.id).select("+password +cnic");
  if (!user) {
    throw new AppError("The user for this token no longer exists.", 401);
  }

  if (user.status === "blocked") {
    throw new AppError("Your account is blocked. Please contact the parking administrator.", 403);
  }

  req.user = user;
  next();
});

export function restrictTo(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to perform this action.", 403));
    }
    next();
  };
}
