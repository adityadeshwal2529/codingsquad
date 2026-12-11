import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    googleId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Not used in version 1 (Google login only)
    passwordHash: { type: String, select: false },
    photoUrl: { type: String, default: "" },
    theme: { type: String, enum: ["light", "dark"], default: "dark" },

    // Onboarding (first-login setup) complete hui ya nahi
    onboardingComplete: { type: Boolean, default: false },

    // Google Calendar (asked only when the user first creates a meeting)
    google: {
      refreshToken: { type: String, select: false },
      calendarConnected: { type: Boolean, default: false },
    },

    // Settings > Notifications
    emailPrefs: {
      contestReminder: { type: Boolean, default: true },
      potdReminder: { type: Boolean, default: true },
      meetingReminder: { type: Boolean, default: true },
      newDoubt: { type: Boolean, default: true },
      doubtReply: { type: Boolean, default: true },
      weeklySummary: { type: Boolean, default: true },
      leave: { type: Boolean, default: true },
      penaltyResult: { type: Boolean, default: true },
      contestLeadMinutes: { type: Number, default: 60 },
    },
  },
  { timestamps: true }
);

// API response: frontend uses `id`; never expose secrets
userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    ret.isGuest = false;
    delete ret._id;
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model("User", userSchema);
