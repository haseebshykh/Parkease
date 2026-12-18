import mongoose from "mongoose";
import { SLOT_STATUS } from "../constants/statuses.js";

const slotSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Slot code is required."],
      unique: true,
      uppercase: true,
      trim: true
    },
    locationName: {
      type: String,
      required: [true, "Parking location is required."],
      trim: true,
      default: "ParkEase Main Plaza"
    },
    zone: {
      type: String,
      required: [true, "Zone is required."],
      trim: true
    },
    floor: {
      type: String,
      required: [true, "Floor is required."],
      trim: true
    },
    type: {
      type: String,
      enum: ["Car", "Bike", "Motorbike", "Van", "EV", "Accessible", "Other"],
      default: "Car"
    },
    pricePerHour: {
      type: Number,
      required: [true, "Price per hour is required."],
      min: [0, "Price cannot be negative."]
    },
    status: {
      type: String,
      enum: Object.values(SLOT_STATUS),
      default: SLOT_STATUS.AVAILABLE,
      uppercase: true
    },
    description: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { timestamps: true }
);

slotSchema.set("toJSON", {
  transform(doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

const Slot = mongoose.model("Slot", slotSchema);
export default Slot;
