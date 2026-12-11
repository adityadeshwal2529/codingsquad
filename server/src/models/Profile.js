import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },

    // Required fields controller mein check hote hain (partial updates allow karne ke liye)
    leetcode: { type: String, trim: true, default: "" },
    linkedinUrl: { type: String, trim: true, default: "" },
    year: { type: String, trim: true, default: "" },
    branch: { type: String, trim: true, default: "" },

    // Optional platforms
    codeforces: { type: String, trim: true, default: "" },
    codechef: { type: String, trim: true, default: "" },
    github: { type: String, trim: true, default: "" },

    // Settings > Privacy: what the team can see (members always see their own)
    privacy: {
      showRating: { type: Boolean, default: true },
      showSolved: { type: Boolean, default: true },
      showTopics: { type: Boolean, default: true },
      showHeatmap: { type: Boolean, default: true },
      showStreak: { type: Boolean, default: true },
    },

    lastManualRefreshAt: { type: Date },
  },
  { timestamps: true, id: false }
);

profileSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Profile = mongoose.model("Profile", profileSchema);
