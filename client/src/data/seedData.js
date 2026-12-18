const now = new Date().toISOString();
const today = new Date().toISOString().slice(0, 10);

export const seedUsers = [
  {
    id: "admin-1",
    name: "ParkEase Admin",
    email: "admin@parkease.com",
    password: "admin123",
    phone: "0300-0000000",
    role: "admin",
    status: "active",
    vehicleNo: "",
    createdAt: now
  },
  {
    id: "user-1",
    name: "Muhammad Usama",
    email: "user@parkease.com",
    password: "user123",
    phone: "0301-1234567",
    role: "user",
    status: "active",
    vehicleNo: "LEA-1234",
    createdAt: now
  },
  {
    id: "user-2",
    name: "Abdullah Khan",
    email: "abdullah@example.com",
    password: "user123",
    phone: "0302-7654321",
    role: "user",
    status: "active",
    vehicleNo: "ICT-2026",
    createdAt: now
  }
];

export const seedSlots = [
  {
    id: "slot-1",
    code: "A-01",
    zone: "Zone A",
    floor: "Ground Floor",
    type: "Car",
    pricePerHour: 80,
    status: "AVAILABLE",
    description: "Near main entrance",
    createdAt: now
  },
  {
    id: "slot-2",
    code: "A-02",
    zone: "Zone A",
    floor: "Ground Floor",
    type: "Car",
    pricePerHour: 80,
    status: "OCCUPIED",
    description: "Covered parking",
    createdAt: now
  },
  {
    id: "slot-3",
    code: "A-03",
    zone: "Zone A",
    floor: "Ground Floor",
    type: "Car",
    pricePerHour: 80,
    status: "AVAILABLE",
    description: "Close to lobby",
    createdAt: now
  },
  {
    id: "slot-4",
    code: "B-01",
    zone: "Zone B",
    floor: "Basement 1",
    type: "Car",
    pricePerHour: 60,
    status: "MAINTENANCE",
    description: "Temporarily unavailable",
    createdAt: now
  },
  {
    id: "slot-5",
    code: "B-02",
    zone: "Zone B",
    floor: "Basement 1",
    type: "Car",
    pricePerHour: 60,
    status: "AVAILABLE",
    description: "Economy parking",
    createdAt: now
  },
  {
    id: "slot-6",
    code: "C-01",
    zone: "Zone C",
    floor: "Basement 2",
    type: "EV",
    pricePerHour: 120,
    status: "AVAILABLE",
    description: "Electric vehicle friendly slot",
    createdAt: now
  },
  {
    id: "slot-7",
    code: "C-02",
    zone: "Zone C",
    floor: "Basement 2",
    type: "EV",
    pricePerHour: 120,
    status: "OCCUPIED",
    description: "EV slot with charging area",
    createdAt: now
  },
  {
    id: "slot-8",
    code: "M-01",
    zone: "Motorbike Zone",
    floor: "Ground Floor",
    type: "Motorbike",
    pricePerHour: 30,
    status: "AVAILABLE",
    description: "Two-wheeler parking",
    createdAt: now
  },
  {
    id: "slot-9",
    code: "D-01",
    zone: "Accessible Zone",
    floor: "Ground Floor",
    type: "Accessible",
    pricePerHour: 50,
    status: "AVAILABLE",
    description: "Accessible slot near elevator",
    createdAt: now
  },
  {
    id: "slot-10",
    code: "E-01",
    zone: "Zone E",
    floor: "Open Area",
    type: "Car",
    pricePerHour: 45,
    status: "AVAILABLE",
    description: "Outdoor economy slot",
    createdAt: now
  }
];

export const seedBookings = [
  {
    id: "booking-1",
    userId: "user-1",
    userName: "Muhammad Usama",
    slotId: "slot-2",
    vehicleNo: "LEA-1234",
    vehicleType: "Car",
    date: today,
    startTime: "10:00",
    endTime: "12:00",
    hours: 2,
    price: 160,
    status: "active",
    createdAt: now
  },
  {
    id: "booking-2",
    userId: "user-2",
    userName: "Abdullah Khan",
    slotId: "slot-7",
    vehicleNo: "ICT-2026",
    vehicleType: "EV",
    date: today,
    startTime: "13:00",
    endTime: "15:00",
    hours: 2,
    price: 240,
    status: "active",
    createdAt: now
  },
  {
    id: "booking-3",
    userId: "user-1",
    userName: "Muhammad Usama",
    slotId: "slot-5",
    vehicleNo: "LEA-1234",
    vehicleType: "Car",
    date: today,
    startTime: "08:00",
    endTime: "09:00",
    hours: 1,
    price: 60,
    status: "completed",
    createdAt: now,
    completedAt: now
  }
];
