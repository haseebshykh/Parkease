import bcrypt from "bcryptjs";
import mongoose from "mongoose";

function normalizeCnic(value) {
  return String(value || "").replace(/\D/g, "");
}

export function maskCnic(value) {
  const digits = normalizeCnic(value);
  if (digits.length !== 13) return "Not provided";
  return `*****-*******-${digits.slice(-1)}`;
}

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters."]
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true
    },
    cnic: {
      type: String,
      required: [true, "CNIC is required."],
      unique: true,
      trim: true,
      set: normalizeCnic,
      validate: {
        validator(value) {
          return /^\d{13}$/.test(String(value || ""));
        },
        message: "CNIC must contain exactly 13 digits."
      },
      select: false
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: [6, "Password must be at least 6 characters."],
      select: false
    },
    phone: {
      type: String,
      trim: true,
      default: ""
    },
    role: {
      type: String,
      enum: ["user", "operator", "admin"],
      default: "user"
    },
    status: {
      type: String,
      enum: ["active", "blocked"],
      default: "active"
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const raw = this.toObject({ getters: false });
  return {
    id: raw._id.toString(),
    name: raw.name,
    email: raw.email,
    phone: raw.phone || "",
    cnicMasked: maskCnic(raw.cnic),
    role: raw.role,
    status: raw.status,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt
  };
};

userSchema.set("toJSON", {
  transform(doc, ret) {
    ret.id = ret._id.toString();
    ret.cnicMasked = maskCnic(ret.cnic);
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    delete ret.cnic;
    return ret;
  }
});

const User = mongoose.model("User", userSchema);
export default User;
