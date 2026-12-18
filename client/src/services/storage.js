import { seedBookings, seedSlots, seedUsers } from "../data/seedData.js";

export const STORAGE_KEYS = {
  users: "parkease_users",
  slots: "parkease_slots",
  bookings: "parkease_bookings",
  authUser: "parkease_auth_user"
};

const canUseStorage = () => typeof window !== "undefined" && window.localStorage;

export function readStorage(key, fallback) {
  if (!canUseStorage()) return fallback;

  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.warn(`Unable to read ${key} from localStorage`, error);
    return fallback;
  }
}

export function writeStorage(key, value) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function removeStorage(key) {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(key);
}

export function initializeStorage() {
  if (!canUseStorage()) return;

  if (!window.localStorage.getItem(STORAGE_KEYS.users)) {
    writeStorage(STORAGE_KEYS.users, seedUsers);
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.slots)) {
    writeStorage(STORAGE_KEYS.slots, seedSlots);
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.bookings)) {
    writeStorage(STORAGE_KEYS.bookings, seedBookings);
  }
}

export function resetSeedData() {
  writeStorage(STORAGE_KEYS.users, seedUsers);
  writeStorage(STORAGE_KEYS.slots, seedSlots);
  writeStorage(STORAGE_KEYS.bookings, seedBookings);
}

export function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
