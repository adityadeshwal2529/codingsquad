import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { COOKIE_NAME } from "../utils/token.js";

// Jis route pe login zaroori hai, wahan ise lagao: router.get("/x", requireAuth, handler)
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw new AppError("Please log in to continue", 401);

  const payload = jwt.verify(token, env.JWT_SECRET); // galat/expired ho toh error handler 401 bhej dega
  const user = await User.findById(payload.sub);
  if (!user) throw new AppError("Account not found, please log in again", 401);

  req.user = user;
  next();
});