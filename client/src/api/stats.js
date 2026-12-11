// REAL stats API for the dashboard graphs and lists
import { apiFetch, qs } from "./http.js";

export const getRatingHistory = (range = "3m") => apiFetch(`/api/stats/rating${qs({ range })}`);
export const getTopicStrength = () => apiFetch("/api/stats/topics");
export const getHeatmap = () => apiFetch("/api/stats/heatmap");
export const getActivityFeed = () => apiFetch("/api/stats/activity");
export const getLeaderboardPreview = () => apiFetch("/api/stats/leaderboard-preview");
export const getOpenDoubts = () => apiFetch("/api/stats/open-doubts");
