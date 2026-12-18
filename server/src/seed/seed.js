import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { seedDatabase } from "./seedDatabase.js";

await connectDB();
await seedDatabase({ force: true });
console.log("ParkEase demo data seeded successfully.");
await mongoose.connection.close();
