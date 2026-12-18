import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    receiptNo: { type: String, unique: true, required: true, trim: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, enum: ["Cash", "Card", "Easypaisa", "JazzCash", "Bank Transfer", "Other"], required: true },
    status: { type: String, enum: ["PAID", "REFUNDED", "VOID"], default: "PAID" },
    paidAt: { type: Date, default: Date.now },
    notes: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
