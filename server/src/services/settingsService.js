import SystemSetting from "../models/SystemSetting.js";

export async function getSettings() {
  return SystemSetting.findOneAndUpdate(
    { key: "default" },
    { $setOnInsert: { key: "default" } },
    { new: true, upsert: true, runValidators: true }
  );
}
