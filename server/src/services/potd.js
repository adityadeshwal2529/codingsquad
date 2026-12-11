import { PotdProblem } from "../models/Potd.js";
import { addDays, potdDateKey } from "../utils/ist.js";
import { fetchDailyHistory, fetchDailyProblem } from "./platforms/leetcode.js";

// Today's POTD: cached in the DB, fetched from LeetCode once per day
export async function getOrCreatePotd(date = potdDateKey()) {
  const existing = await PotdProblem.findOne({ date });
  if (existing) return existing;
  if (date !== potdDateKey()) return null; // only today's can be fetched

  try {
    const d = await fetchDailyProblem();
    return await PotdProblem.findOneAndUpdate({ date: d.date }, { $setOnInsert: d }, { upsert: true, new: true });
  } catch (err) {
    console.error("POTD fetch failed:", err.message);
    return null;
  }
}

// Fills missing days of the last `days` days (the "previous POTDs" list), once per month from LeetCode
export async function ensurePotdHistory(days = 8) {
  const today = potdDateKey();
  const wanted = [];
  for (let i = 1; i <= days; i++) wanted.push(addDays(today, -i));

  const have = new Set((await PotdProblem.find({ date: { $in: wanted } }).select("date").lean()).map((p) => p.date));
  const missing = wanted.filter((d) => !have.has(d));
  if (!missing.length) return;

  const months = [...new Set(missing.map((d) => d.slice(0, 7)))];
  for (const m of months) {
    try {
      const [year, month] = m.split("-").map(Number);
      for (const c of await fetchDailyHistory(year, month)) {
        if (c.date <= today) await PotdProblem.updateOne({ date: c.date }, { $setOnInsert: c }, { upsert: true });
      }
    } catch (err) {
      console.error("POTD history fetch failed:", err.message);
    }
  }
}
