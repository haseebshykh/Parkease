import Booking from "../models/Booking.js";
import Complaint from "../models/Complaint.js";
import ContactMessage from "../models/ContactMessage.js";
import Feedback from "../models/Feedback.js";
import Payment from "../models/Payment.js";
import Slot from "../models/Slot.js";
import SystemSetting from "../models/SystemSetting.js";
import User from "../models/User.js";
import { buildSeedBookings, seedComplaints, seedContacts, seedFeedback, seedSlots, seedUsers } from "./seedData.js";

export async function seedDatabase({ force = false } = {}) {
  const userCount = await User.countDocuments();
  const slotCount = await Slot.countDocuments();

  if (!force && userCount > 0 && slotCount > 0) {
    return {
      skipped: true,
      users: await User.find().sort({ createdAt: -1 }),
      slots: await Slot.find().sort({ code: 1 }),
      bookings: await Booking.find().sort({ createdAt: -1 })
    };
  }

  await Promise.all([
    Payment.deleteMany({}),
    Complaint.deleteMany({}),
    Feedback.deleteMany({}),
    ContactMessage.deleteMany({}),
    Booking.deleteMany({}),
    Slot.deleteMany({}),
    User.deleteMany({}),
    SystemSetting.deleteMany({})
  ]);

  const users = [];
  for (const userData of seedUsers) {
    users.push(await User.create(userData));
  }

  const slots = await Slot.insertMany(seedSlots);
  const bookings = await Booking.insertMany(buildSeedBookings(users, slots));
  const userOne = users.find((user) => user.email === "user@parkease.com");
  const operator = users.find((user) => user.email === "operator@parkease.com");

  await Complaint.insertMany(seedComplaints.map((item) => ({ ...item, user: userOne._id })));
  await Feedback.insertMany(seedFeedback.map((item) => ({ ...item, user: item.email === userOne.email ? userOne._id : users.find((user) => user.email === item.email)?._id })));
  await ContactMessage.insertMany(seedContacts);

  const completed = bookings.find((booking) => booking.status === "COMPLETED");
  if (completed) {
    await Payment.create({
      receiptNo: completed.receiptNo,
      booking: completed._id,
      user: completed.user,
      receivedBy: operator._id,
      amount: completed.finalAmount,
      method: completed.paymentMethod,
      status: "PAID",
      paidAt: completed.actualExitAt
    });
  }

  await SystemSetting.create({
    key: "default",
    businessName: "ParkEase",
    locationName: "ParkEase Main Plaza",
    bookingWindowHours: 48,
    gracePeriodMinutes: 5,
    billingIncrementMinutes: 1,
    contactEmail: "parkease@gmail.com",
    contactPhone: "03216134521",
    currency: "PKR",
    timeZone: "Asia/Karachi"
  });

  return { skipped: false, users, slots, bookings };
}
