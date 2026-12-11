import mongoose from "mongoose";

const { Schema } = mongoose;
const oid = (ref) => ({ type: Schema.Types.ObjectId, ref, required: true });

const weeklyScoreSchema = new Schema(
  {
    teamId: oid("Team"),
    userId: oid("User"),
    weekStart: { type: String, required: true },
    points: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    activeDays: { type: Number, default: 0 },
    rank: { type: Number, default: 0 }, // 0 = not ranked (no active days)
    easy: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    hard: { type: Number, default: 0 },
    potdDays: { type: Number, default: 0 },
    contests: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
  },
  { timestamps: true }
);
weeklyScoreSchema.index({ teamId: 1, userId: 1, weekStart: 1 }, { unique: true });
weeklyScoreSchema.index({ teamId: 1, weekStart: 1, rank: 1 });

const penaltySchema = new Schema(
  {
    teamId: oid("Team"),
    text: { type: String, required: true, trim: true, maxlength: 120 },
    addedBy: oid("User"),
  },
  { timestamps: true }
);

const penaltyHistorySchema = new Schema(
  {
    teamId: oid("Team"),
    userId: oid("User"),
    weekStart: { type: String, required: true },
    penaltyId: { type: Schema.Types.ObjectId, ref: "Penalty" },
    text: { type: String, required: true },
  },
  { timestamps: true }
);
// Server picks once per week: a refresh can never produce a second spin
penaltyHistorySchema.index({ teamId: 1, weekStart: 1 }, { unique: true });

export const WeeklyScore = mongoose.model("WeeklyScore", weeklyScoreSchema);
export const Penalty = mongoose.model("Penalty", penaltySchema);
export const PenaltyHistory = mongoose.model("PenaltyHistory", penaltyHistorySchema);
