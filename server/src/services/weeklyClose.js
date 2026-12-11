import { WeeklyScore } from "../models/Weekly.js";
import { Goal } from "../models/Practice.js";
import { Team } from "../models/Team.js";
import { computeWeekLeaderboard, weekStats } from "./leaderboard.js";
import { goalProgress } from "./goals.js";
import { spinPenalty } from "./penaltyWheel.js";
import { evaluateBadges } from "./badges.js";
import { notify } from "./notify.js";
import { logActivity } from "./activity.js";

// Runs once per team when a week ends (Sunday night IST). Safe to run twice.
export async function closeWeek(team, weekKey) {
  if (await WeeklyScore.exists({ teamId: team._id, weekStart: weekKey })) return;

  const lb = await computeWeekLeaderboard(team._id, weekKey);
  if (lb.teamLeave || !lb.rows.length) return; // team-wide leave: no leaderboard, no penalty

  try {
    await WeeklyScore.insertMany(
      lb.rows.map((r) => ({
        teamId: team._id,
        userId: r.userId,
        weekStart: weekKey,
        points: r.points,
        score: r.score,
        activeDays: r.activeDays,
        rank: r.rank,
        easy: r.easy,
        medium: r.medium,
        hard: r.hard,
        potdDays: r.potdDays,
        contests: r.contests,
        streak: r.streak,
      })),
      { ordered: false }
    );
  } catch (err) {
    if (err.code !== 11000 && !err.writeErrors) throw err; // duplicate rows are fine
  }

  // Mark each member's weekly goal as achieved or not
  const ids = lb.rows.map((r) => r.userId);
  const goals = await Goal.find({ userId: { $in: ids }, weekStart: weekKey });
  if (goals.length) {
    const { byUser } = await weekStats(team._id, weekKey, ids);
    for (const g of goals) {
      g.achieved = goalProgress(g.targets, byUser.get(String(g.userId))).met;
      await g.save();
    }
  }

  // Optional Penalty Wheel for the last-placed eligible member
  if (lb.worst) await spinPenalty(team, weekKey, lb.worst);

  // Weekly summary (email respects each user's preference)
  const top = lb.rows.filter((r) => r.rank > 0).slice(0, 3);
  const topText = top.map((r) => `${r.rank}. ${r.name} (${r.score})`).join("\n");
  for (const r of lb.rows) {
    await notify([r.userId], {
      type: "weekly_summary",
      title: "Your weekly summary",
      body: `Week of ${weekKey} is closed.\n${topText}\n\nYour rank: ${r.rank > 0 ? r.rank : "on leave"}, score ${r.score}.`,
      link: "/leaderboard",
      emailKey: "weeklySummary",
    });
  }
  if (lb.best) await logActivity(team._id, lb.best.userId, "leaderboard", `topped the weekly leaderboard (week of ${weekKey})`);

  for (const r of lb.rows) evaluateBadges(r.userId).catch(() => {});
}

export async function closeWeekForAllTeams(weekKey) {
  for (const team of await Team.find()) {
    try {
      await closeWeek(team, weekKey);
    } catch (err) {
      console.error(`[weekly] team ${team._id} failed:`, err.message);
    }
  }
}
