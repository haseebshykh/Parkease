import mongoose from "mongoose";
import { BOOKING_STATUS } from "../constants/statuses.js";

function buildBookingCode() {
  const now = new Date();
  const date = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}`;
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `PE-${date}-${random}`;
}

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true, uppercase: true, trim: true, default: buildBookingCode },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: [true, "Booking user is required."] },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: [true, "Booking slot is required."] },
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, required: true, trim: true, lowercase: true },
    userCnic: { type: String, required: true, trim: true, select: false },
    slotCode: { type: String, required: true, trim: true, uppercase: true },
    locationName: { type: String, required: true, trim: true },
    vehicleNo: { type: String, required: [true, "Vehicle registration number is required."], trim: true, uppercase: true },
    vehicleType: { type: String, enum: ["Car", "Bike", "Motorbike", "Van", "EV", "Accessible", "Other"], default: "Car" },
    vehicleMake: { type: String, trim: true, default: "" },
    vehicleModel: { type: String, trim: true, default: "" },
    vehicleColor: { type: String, trim: true, default: "" },
    entryDate: { type: String, required: true },
    entryTime: { type: String, required: true },
    scheduledEntryAt: { type: Date, required: true, index: true },
    actualEntryAt: { type: Date, default: null },
    actualExitAt: { type: Date, default: null },
    hourlyRate: { type: Number, required: true, min: 0 },
    billableMinutes: { type: Number, default: 0, min: 0 },
    billableHours: { type: Number, default: 0, min: 0 },
    finalAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.CONFIRMED,
      index: true
    },
    paymentStatus: { type: String, enum: ["UNPAID", "PAID", "WAIVED"], default: "UNPAID" },
    paymentMethod: { type: String, trim: true, default: "" },
    receiptNo: { type: String, trim: true, default: "" },
    checkedInBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    checkedOutBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    cancelledAt: { type: Date, default: null },
    expiredAt: { type: Date, default: null },
    expirationReason: { type: String, trim: true, default: "" },
    completedAt: { type: Date, default: null },
    notes: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ slot: 1, status: 1 });
bookingSchema.index({ vehicleNo: 1, status: 1 });
bookingSchema.index({ bookingCode: 1 });

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
