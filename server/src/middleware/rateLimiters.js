import rateLimit from "express-rate-limit";

const base = {
  standardHeaders: true,
  legacyHeaders: false,
};

// Poore /api pe general limit
export const globalLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: { success: false, message: "Too many requests, please try again later." },
});

// Aage use honge: login, join, refresh endpoints ke liye
export const authLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { success: false, message: "Too many attempts, please try again later." },
});

export const joinLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { success: false, message: "Too many join attempts, please try again later." },
});

export const refreshLimiter = rateLimit({
  ...base,
  windowMs: 5 * 60 * 1000,
  limit: 5,
  message: { success: false, message: "Refresh is on cooldown, please wait a few minutes." },
});