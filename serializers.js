import { maskCnic } from "../models/User.js";

export function serializeUser(user) {
  if (!user) return null;
  if (typeof user.toSafeJSON === "function") return user.toSafeJSON();
  const raw = user.toObject ? user.toObject() : user;
  return {
    id: raw._id?.toString?.() || raw.id,
    name: raw.name,
    email: raw.email,
    phone: raw.phone || "",
    cnicMasked: maskCnic(raw.cnic),
    role: raw.role,
    status: raw.status,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt
  };
}

export function serializeSlot(slot) {
  if (!slot) return null;
  return slot.toJSON ? slot.toJSON() : slot;
}

export function serializeBooking(booking) {
  if (!booking) return null;
  const raw = booking.toObject ? booking.toObject() : booking;
  const userSource = raw.user;
  const slotSource = raw.slot;
  return {
    id: raw._id?.toString?.() || raw.id,
    bookingCode: raw.bookingCode,
    userId: userSource?._id?.toString?.() || userSource?.toString?.() || raw.userId,
    userName: userSource?.name || raw.userName,
    userEmail: userSource?.email || raw.userEmail,
    userCnicMasked: maskCnic(raw.userCnic || userSource?.cnic),
    slotId: slotSource?._id?.toString?.() || slotSource?.toString?.() || raw.slotId,
    slotCode: slotSource?.code || raw.slotCode,
    locationName: slotSource?.locationName || raw.locationName,
    vehicleNo: raw.vehicleNo,
    vehicleType: raw.vehicleType,
    vehicleMake: raw.vehicleMake || "",
    vehicleModel: raw.vehicleModel || "",
    vehicleColor: raw.vehicleColor || "",
    entryDate: raw.entryDate,
    entryTime: raw.entryTime,
    scheduledEntryAt: raw.scheduledEntryAt,
    actualEntryAt: raw.actualEntryAt,
    actualExitAt: raw.actualExitAt,
    hourlyRate: raw.hourlyRate,
    billableMinutes: raw.billableMinutes || 0,
    billableHours: raw.billableHours || 0,
    finalAmount: raw.finalAmount || 0,
    status: raw.status,
    paymentStatus: raw.paymentStatus,
    paymentMethod: raw.paymentMethod || "",
    receiptNo: raw.receiptNo || "",
    cancelledAt: raw.cancelledAt,
    expiredAt: raw.expiredAt,
    expirationReason: raw.expirationReason || "",
    completedAt: raw.completedAt,
    notes: raw.notes || "",
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt
  };
}
