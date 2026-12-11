// REAL leaderboard API
import { apiFetch, qs } from "./http.js";

const filters = (f = {}) => qs({ range: f.range, source: f.source, topic: f.topic, difficulty: f.difficulty });

export const getTeamMembers = () => apiFetch("/api/leaderboard/members");

// ----- contests -----
export const getContests = () => apiFetch("/api/leaderboard/contests");
export const getContestBoard = (id) => apiFetch(`/api/leaderboard/contests/${encodeURIComponent(id)}`);
export const getContestTrend = () => apiFetch("/api/leaderboard/contest-trend");

// ----- questions solved and doubts (with filters) -----
export const getQuestionsBoard = (f) => apiFetch(`/api/leaderboard/questions${filters(f)}`);
export const getDoubtsBoard = (f) => apiFetch(`/api/leaderboard/doubts${filters(f)}`);

// ----- overall weekly rank -----
export const getRankHistory = () => apiFetch("/api/leaderboard/rank-history");
export const getHighlights = () => apiFetch("/api/leaderboard/highlights");
export const getComparison = () => apiFetch("/api/leaderboard/comparison");
