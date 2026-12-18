import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    customerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    serviceCategory: {
      type: String,
      enum: ["Booking experience", "Parking environment", "Operator service", "Payment experience", "Application experience", "Overall experience"],
      required: true
    },
    message: { type: String, required: true, trim: true },
    wouldRecommend: { type: Boolean, required: true },
    approved: { type: Boolean, default: false },
    adminNote: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

const Feedback = mongoose.model("Feedback", feedbackSchema);
export default Feedback;
