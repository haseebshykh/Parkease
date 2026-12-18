import mongoose from "mongoose";

const customerCategories = ["Booking issue", "Payment issue", "Parking slot issue", "Operator behaviour", "Vehicle safety concern", "Account issue", "Technical issue", "Other"];
const operatorCategories = ["System problem", "Slot-status problem", "Customer dispute", "Billing problem", "Security concern", "Equipment problem", "Management support", "Other"];

const complaintSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    submittedByRole: { type: String, enum: ["user", "operator", "admin"], default: "user" },
    customerName: { type: String, required: true, trim: true },
    operatorId: { type: String, trim: true, default: "" },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: "" },
    cnic: { type: String, trim: true, default: "", select: false },
    bookingCode: { type: String, trim: true, uppercase: true, default: "" },
    vehicleNo: { type: String, trim: true, uppercase: true, default: "" },
    category: { type: String, enum: [...new Set([...customerCategories, ...operatorCategories])], required: true },
    subject: { type: String, required: true, trim: true },
    details: { type: String, required: true, trim: true },
    status: { type: String, enum: ["New", "Under Review", "In Progress", "Resolved", "Rejected", "Closed"], default: "New" },
    adminResponse: { type: String, trim: true, default: "" },
    respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    respondedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export { customerCategories, operatorCategories };
const Complaint = mongoose.model("Complaint", complaintSchema);
export default Complaint;
