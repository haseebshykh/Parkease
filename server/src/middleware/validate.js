import validator from "validator";
import AppError from "../utils/AppError.js";

export function requireFields(body, fields) {
  const missing = fields.filter((field) => body[field] === undefined || body[field] === null || String(body[field]).trim() === "");
  if (missing.length) {
    throw new AppError(`Missing required field(s): ${missing.join(", ")}.`, 400);
  }
}

export function validateEmail(email) {
  if (!validator.isEmail(String(email || ""))) {
    throw new AppError("Please provide a valid email address.", 400);
  }
}

export function validateMongoId(id, name = "id") {
  if (!validator.isMongoId(String(id || ""))) {
    throw new AppError(`Invalid ${name}.`, 400);
  }
}
