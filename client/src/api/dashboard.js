// REAL dashboard API: GET /api/dashboard
import { apiFetch } from "./http.js";

export const getDashboard = () => apiFetch("/api/dashboard");
