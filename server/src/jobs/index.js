import cron from "node-cron";
import { env } from "../config/env.js";
import { Team, TeamMember } from "../models/Team.js";
import { ContestRsvp } from "../models/Contest.js";
import { Meeting } from "../models/Meeting.js";
import { PotdEntry } from "../models/Potd.js";
import { DONE_STATUSES } from "../config/constants.js";
import { User } from "../models/User.js";
import { enrichRecentContests } from "../services/contestInfo.js";
import { addDays, potdDateKey, weekStartKey, dateKey } from "../utils/ist.js";
import { refreshUser } from "../services/platforms/index.js";
import { syncContests } from "../services/contestSync.js";
import { getOrCreatePotd } from "../services/potd.js";
import { closeWeekForAllTeams } from "../services/weeklyClose.js";
import { leaveMapForTeam } from "../services/leave.js";
import { notify } from "../services/notify.js";

// Logs errors instead of crashing the server
const safe = (name, fn) => async () => {
  try {
    await fn();
  } catch (err) {
    console.error(`[job:${name}]`, err);
  }
};

const IST = { timezone: "Asia/Kolkata" };

async function refreshAllUsers() {
  const ids = await TeamMember.distinct("userId");
  console.log(`[job:refresh] refreshing ${ids.length} user(s)`);
  for (const id of ids) {
    try {
      await refreshUser(id);
    } catch (err) {
      console.error(`[job:refresh] user ${id}:`, err.message);
    }
  }
}

// Everyone who is coming gets a reminder, `contestLeadMinutes` before the start (their own setting)
async function contestReminders() {
  const now = Date.now();
  const rsvps = await ContestRsvp.find({ status: "coming", reminded: { $ne: true } }).populate("contestId").lean();

  for (const r of rsvps) {
    const c = r.contestId;
    if (!c || c.startTime.getTime() <= now) continue;
    const user = await User.findById(r.userId).select("emailPrefs");
    const lead = (user?.emailPrefs?.contestLeadMinutes ?? 60) * 60000;
    if (c.startTime.getTime() - now > lead) continue;

    await notify([r.userId], {
      type: "contest_reminder",
      title: `${c.name} starts soon`,
      body: `Starts at ${c.startTime.toUTCString()}\n${c.url}`,
      link: "/contests",
      emailKey: "contestReminder",
    });
    await ContestRsvp.updateOne({ _id: r._id }, { $set: { reminded: true } });
  }
}

async function meetingReminders() {
  const now = new Date();
  const soon = await Meeting.find({ startTime: { $gt: now, $lte: new Date(now.getTime() + 30 * 60000) }, reminderSent: { $ne: true } });
  for (const m of soon) {
    await notify(m.invited, {
      type: "meeting_reminder",
      title: `Starting soon: ${m.title}`,
      body: m.meetLink ? `Join: ${m.meetLink}` : "Your team meeting starts in about 30 minutes.",
      link: "/meetings",
      emailKey: "meetingReminder",
    });
    m.reminderSent = true;
    await m.save();
  }
}

// 8 PM IST: remind members who have not solved today's POTD (people on leave are skipped)
async function potdReminders() {
  const potd = await getOrCreatePotd();
  if (!potd) return;
  const today = dateKey();
  for (const team of await Team.find().select("_id")) {
    const [members, done, leave] = await Promise.all([
      TeamMember.find({ teamId: team._id }).select("userId").lean(),
      PotdEntry.find({ potdId: potd._id, teamId: team._id, status: { $in: DONE_STATUSES } }).select("userId").lean(),
      leaveMapForTeam(team._id, today, today),
    ]);
    const doneSet = new Set(done.map((d) => String(d.userId)));
    const todo = members.map((m) => m.userId).filter((id) => !doneSet.has(String(id)) && !leave.forUser(id).has(today));
    await notify(todo, {
      type: "potd_reminder",
      title: "Today's POTD is still open",
      body: `${potd.title} (${potd.difficulty}). Keep your streak going!`,
      link: "/potd",
      emailKey: "potdReminder",
    });
  }
}

export function startJobs() {
  if (env.NODE_ENV === "test") return;

  // Data refresh every 4 hours
  cron.schedule("0 */4 * * *", safe("refresh", refreshAllUsers), IST);
  // Contest calendar every 6 hours
  cron.schedule("10 */6 * * *", safe("contests", syncContests), IST);
  cron.schedule("40 */3 * * *", safe("contest-info", enrichRecentContests), IST);
  // New POTD right after LeetCode rolls over (00:00 UTC)
  cron.schedule("5 0 * * *", safe("potd", getOrCreatePotd), { timezone: "UTC" });
  cron.schedule("0 20 * * *", safe("potd-reminder", potdReminders), IST);
  // Reminders
  cron.schedule("*/10 * * * *", safe("contest-reminders", contestReminders), IST);
  cron.schedule("*/5 * * * *", safe("meeting-reminders", meetingReminders), IST);
  // Sunday 23:50 IST: last refresh of the week. Monday 00:01 IST: close the week that just ended.
  cron.schedule("50 23 * * 0", safe("week-refresh", refreshAllUsers), IST);
  cron.schedule("1 0 * * 1", safe("week-close", () => closeWeekForAllTeams(addDays(weekStartKey(), -7))), IST);

  console.log("Background jobs scheduled");

  // Warm up once after start so a fresh deploy is not empty
  setTimeout(safe("startup-contests", syncContests), 5000);
  setTimeout(safe("startup-potd", getOrCreatePotd), 8000);
  setTimeout(safe("startup-contest-info", enrichRecentContests), 20000);
}

export { potdDateKey };
