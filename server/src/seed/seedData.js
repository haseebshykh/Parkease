import { businessNowParts } from "../utils/time.js";

const now = new Date();
const nextTwoHours = new Date(now.getTime() + 2 * 60 * 60 * 1000);
const nextFourHours = new Date(now.getTime() + 4 * 60 * 60 * 1000);
const checkedInAt = new Date(now.getTime() - 45 * 60 * 1000);
const completedEntry = new Date(now.getTime() - 3 * 60 * 60 * 1000);
const completedExit = new Date(now.getTime() - 90 * 60 * 1000);
const nextTwoParts = businessNowParts(nextTwoHours);
const nextFourParts = businessNowParts(nextFourHours);
const completedParts = businessNowParts(completedEntry);

export const seedUsers = [
  {
    name: "ParkEase Admin",
    email: "admin@parkease.com",
    cnic: "3520212345671",
    password: "admin123",
    phone: "03216134521",
    role: "admin",
    status: "active"
  },
  {
    name: "ParkEase Operator",
    email: "operator@parkease.com",
    cnic: "3520212345672",
    password: "operator123",
    phone: "03001112222",
    role: "operator",
    status: "active"
  },
  {
    name: "Muhammad Usama",
    email: "user@parkease.com",
    cnic: "3520212345673",
    password: "user123",
    phone: "03011234567",
    role: "user",
    status: "active"
  },
  {
    name: "Abdullah Khan",
    email: "abdullah@example.com",
    cnic: "3520212345674",
    password: "user123",
    phone: "03027654321",
    role: "user",
    status: "active"
  }
];

export const seedSlots = [
  { code: "A-01", locationName: "ParkEase Main Plaza", zone: "Zone A", floor: "Ground Floor", type: "Car", pricePerHour: 80, status: "AVAILABLE", description: "Covered slot near the main entrance" },
  { code: "A-02", locationName: "ParkEase Main Plaza", zone: "Zone A", floor: "Ground Floor", type: "Car", pricePerHour: 80, status: "RESERVED", description: "Covered parking with CCTV coverage" },
  { code: "A-03", locationName: "ParkEase Main Plaza", zone: "Zone A", floor: "Ground Floor", type: "Car", pricePerHour: 80, status: "AVAILABLE", description: "Close to the customer lobby" },
  { code: "B-01", locationName: "ParkEase Main Plaza", zone: "Zone B", floor: "Basement 1", type: "Car", pricePerHour: 60, status: "MAINTENANCE", description: "Temporarily closed for maintenance" },
  { code: "B-02", locationName: "ParkEase Main Plaza", zone: "Zone B", floor: "Basement 1", type: "Car", pricePerHour: 60, status: "AVAILABLE", description: "Economy covered parking" },
  { code: "C-01", locationName: "ParkEase Main Plaza", zone: "Zone C", floor: "Basement 2", type: "EV", pricePerHour: 120, status: "AVAILABLE", description: "EV-friendly parking near charging area" },
  { code: "C-02", locationName: "ParkEase Main Plaza", zone: "Zone C", floor: "Basement 2", type: "EV", pricePerHour: 120, status: "OCCUPIED", description: "EV slot with operator-assisted access" },
  { code: "M-01", locationName: "ParkEase Main Plaza", zone: "Bike Zone", floor: "Ground Floor", type: "Bike", pricePerHour: 30, status: "AVAILABLE", description: "Secure two-wheeler parking" },
  { code: "D-01", locationName: "ParkEase Main Plaza", zone: "Accessible Zone", floor: "Ground Floor", type: "Accessible", pricePerHour: 50, status: "AVAILABLE", description: "Accessible slot near elevator" },
  { code: "V-01", locationName: "ParkEase Main Plaza", zone: "Van Zone", floor: "Open Area", type: "Van", pricePerHour: 100, status: "AVAILABLE", description: "Wide bay for vans and larger vehicles" },
  { code: "E-01", locationName: "ParkEase City Center", zone: "Zone E", floor: "Open Area", type: "Car", pricePerHour: 45, status: "UNAVAILABLE", description: "Temporarily unavailable due to event operations" }
];

export function buildSeedBookings(users, slots) {
  const userOne = users.find((user) => user.email === "user@parkease.com");
  const userTwo = users.find((user) => user.email === "abdullah@example.com");
  const operator = users.find((user) => user.email === "operator@parkease.com");
  const slotA02 = slots.find((slot) => slot.code === "A-02");
  const slotC02 = slots.find((slot) => slot.code === "C-02");
  const slotB02 = slots.find((slot) => slot.code === "B-02");

  return [
    {
      bookingCode: "PE-DEMO-1001",
      user: userOne._id,
      slot: slotA02._id,
      userName: userOne.name,
      userEmail: userOne.email,
      userCnic: userOne.cnic,
      slotCode: slotA02.code,
      locationName: slotA02.locationName,
      vehicleNo: "LEA-1234",
      vehicleType: "Car",
      vehicleMake: "Toyota",
      vehicleModel: "Corolla",
      vehicleColor: "White",
      entryDate: nextTwoParts.date,
      entryTime: nextTwoParts.time,
      scheduledEntryAt: nextTwoHours,
      hourlyRate: slotA02.pricePerHour,
      status: "CONFIRMED"
    },
    {
      bookingCode: "PE-DEMO-1002",
      user: userTwo._id,
      slot: slotC02._id,
      userName: userTwo.name,
      userEmail: userTwo.email,
      userCnic: userTwo.cnic,
      slotCode: slotC02.code,
      locationName: slotC02.locationName,
      vehicleNo: "ICT-2026",
      vehicleType: "EV",
      vehicleMake: "MG",
      vehicleModel: "ZS EV",
      vehicleColor: "Blue",
      entryDate: nextFourParts.date,
      entryTime: nextFourParts.time,
      scheduledEntryAt: nextFourHours,
      actualEntryAt: checkedInAt,
      hourlyRate: slotC02.pricePerHour,
      status: "CHECKED_IN",
      checkedInBy: operator._id
    },
    {
      bookingCode: "PE-DEMO-1003",
      user: userOne._id,
      slot: slotB02._id,
      userName: userOne.name,
      userEmail: userOne.email,
      userCnic: userOne.cnic,
      slotCode: slotB02.code,
      locationName: slotB02.locationName,
      vehicleNo: "LEA-1234",
      vehicleType: "Car",
      vehicleMake: "Toyota",
      vehicleModel: "Corolla",
      vehicleColor: "White",
      entryDate: completedParts.date,
      entryTime: completedParts.time,
      scheduledEntryAt: completedEntry,
      actualEntryAt: completedEntry,
      actualExitAt: completedExit,
      hourlyRate: slotB02.pricePerHour,
      billableMinutes: 90,
      billableHours: 1.5,
      finalAmount: 90,
      status: "COMPLETED",
      paymentStatus: "PAID",
      paymentMethod: "Cash",
      receiptNo: "PER-DEMO-1003",
      checkedInBy: operator._id,
      checkedOutBy: operator._id,
      completedAt: completedExit
    }
  ];
}

export const seedComplaints = [
  {
    customerName: "Muhammad Usama",
    email: "user@parkease.com",
    phone: "03011234567",
    cnic: "3520212345673",
    bookingCode: "PE-DEMO-1001",
    vehicleNo: "LEA-1234",
    category: "Booking issue",
    subject: "Need confirmation of reserved entry time",
    details: "Please confirm that my booking will remain valid during the five-minute grace period.",
    status: "Under Review"
  }
];

export const seedFeedback = [
  {
    customerName: "Abdullah Khan",
    email: "abdullah@example.com",
    rating: 5,
    serviceCategory: "Overall experience",
    message: "The operator-assisted exit and actual-time billing made the process clear and fair.",
    wouldRecommend: true,
    approved: true
  },
  {
    customerName: "Muhammad Usama",
    email: "user@parkease.com",
    rating: 4,
    serviceCategory: "Application experience",
    message: "Live slot status is useful and the booking flow is easy to understand.",
    wouldRecommend: true,
    approved: true
  }
];

export const seedContacts = [
  {
    fullName: "Ali Raza",
    email: "ali@example.com",
    phone: "03005554444",
    subject: "Corporate parking plan",
    message: "Please share information about monthly parking support for a small office team.",
    status: "New"
  }
];
