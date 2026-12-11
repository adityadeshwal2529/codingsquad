import { z } from "zod";
import { Profile } from "../models/Profile.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { refreshUser } from "../services/platforms/index.js";

// In sab fields ke bina onboarding complete nahi hogi
const REQUIRED = ["leetcode", "linkedinUrl", "year", "branch"];

// ---------- Validation ----------
const LEETCODE_RE = /^[A-Za-z0-9_.-]{1,40}$/;
const CODEFORCES_RE = /^[A-Za-z0-9_.-]{1,40}$/;
const CODECHEF_RE = /^[A-Za-z0-9_]{1,40}$/;
const GITHUB_RE = /^[A-Za-z0-9-]{1,39}$/;
const LINKEDIN_RE = /^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?(\?.*)?$/i;

// "" allow hai taaki user optional field khaali karke hata sake
const username = (re, label) =>
  z.string().trim().refine((v) => v === "" || re.test(v), `Enter a valid ${label} username`);

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80).optional(),
  photoUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https?:\/\//.test(v), "Photo must be a valid link")
    .nullable()
    .optional(),

  leetcode: username(LEETCODE_RE, "LeetCode").optional(),
  codeforces: username(CODEFORCES_RE, "Codeforces").optional(),
  codechef: username(CODECHEF_RE, "CodeChef").optional(),
  github: username(GITHUB_RE, "GitHub").optional(),
  linkedinUrl: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || LINKEDIN_RE.test(v), "Paste your full LinkedIn link, like https://www.linkedin.com/in/your-name")
    // query (?...) aur aakhri "/" hata ke saaf link store karte hain
    .transform((v) => v.replace(/[?#].*$/, "").replace(/\/$/, ""))
    .optional(),
  year: z.string().trim().max(40).optional(),
  branch: z.string().trim().max(60).optional(),

  privacy: z
    .object({
      showRating: z.boolean().optional(),
      showSolved: z.boolean().optional(),
      showTopics: z.boolean().optional(),
      showHeatmap: z.boolean().optional(),
      showStreak: z.boolean().optional(),
    })
    .optional(),
});

// Frontend ka profile shape. `null` = onboarding abhi complete nahi hui.
function toClientProfile(user, p) {
  if (!p || !user.onboardingComplete) return null;
  return {
    name: user.name,
    photoUrl: user.photoUrl || null,
    year: p.year,
    branch: p.branch,
    leetcode: p.leetcode,
    codeforces: p.codeforces,
    codechef: p.codechef,
    github: p.github,
    linkedinUrl: p.linkedinUrl,
  };
}

// ---------- Handlers ----------

// GET /api/profile
export const getProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ userId: req.user._id });
  res.json({ success: true, user: req.user, profile: toClientProfile(req.user, profile) });
});

// PATCH /api/profile  (onboarding aur Profile settings dono yahi use karte hain)
export const saveProfile = asyncHandler(async (req, res) => {
  const { name, photoUrl, privacy, ...fields } = req.body;

  let profile = await Profile.findOne({ userId: req.user._id });
  if (!profile) profile = new Profile({ userId: req.user._id });

  Object.assign(profile, fields);
  if (privacy) {
    for (const [key, value] of Object.entries(privacy)) profile.privacy[key] = value;
  }

  const missing = REQUIRED.filter((key) => !profile[key]);
  if (missing.length > 0) {
    throw new AppError(
      "Please fill all the required fields",
      400,
      missing.map((field) => ({ field, message: "This field is required" }))
    );
  }

  await profile.save();

  if (name !== undefined) req.user.name = name;
  if (photoUrl !== undefined) req.user.photoUrl = photoUrl || "";
  req.user.onboardingComplete = true;
  await req.user.save();

  refreshUser(req.user._id).catch(() => {}); // pehli baar platform data load

  res.json({ success: true, user: req.user, profile: toClientProfile(req.user, profile) });
});
