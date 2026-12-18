import mongoose from "mongoose";

const systemSettingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "default" },
    businessName: { type: String, default: "ParkEase", trim: true },
    locationName: { type: String, default: "ParkEase Main Plaza", trim: true },
    bookingWindowHours: { type: Number, default: 48, min: 1, max: 168 },
    gracePeriodMinutes: { type: Number, default: 5, min: 1, max: 240 },
    billingIncrementMinutes: { type: Number, default: 1, min: 1, max: 60 },
    contactEmail: { type: String, default: "parkease@gmail.com", trim: true, lowercase: true },
    contactPhone: { type: String, default: "03216134521", trim: true },
    currency: { type: String, default: "PKR", trim: true, uppercase: true },
    timeZone: { type: String, default: "Asia/Karachi", trim: true },
    mission: {
      type: String,
      default: "Our mission is to provide a smart, secure and convenient parking experience through modern technology."
    }
  },
  { timestamps: true }
);

systemSettingSchema.set("toJSON", {
  transform(doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

const SystemSetting = mongoose.model("SystemSetting", systemSettingSchema);
export default SystemSetting;
