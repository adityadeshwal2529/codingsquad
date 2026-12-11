import mongoose from "mongoose";
import { PLATFORMS } from "../config/constants.js";

const { Schema } = mongoose;

// Latest cached data per user per platform (served when the external API fails)
const platformDataSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    platform: { type: String, enum: PLATFORMS, required: true },
    username: { type: String, default: "" },
    status: { type: String, enum: ["ok", "error", "missing"], default: "missing" },
    lastUpdated: Date,
    lastError: { type: String, default: "" },
    latest: { type: Schema.Types.Mixed, default: null }, // { solved, rating, topicCounts, extra }
    calendar: { type: Schema.Types.Mixed, default: {} }, // { "YYYY-MM-DD": count }
    contestHistory: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true, minimize: false }
);
platformDataSchema.index({ userId: 1, platform: 1 }, { unique: true });

// One snapshot per user per platform per day, for history graphs
const snapshotSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  platform: { type: String, enum: PLATFORMS, required: true },
  date: { type: String, required: true },
  solved: {
    total: { type: Number, default: 0 },
    easy: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    hard: { type: Number, default: 0 },
  },
  rating: { type: Number, default: null },
  topicCounts: { type: Schema.Types.Mixed, default: {} },
});
snapshotSchema.index({ userId: 1, platform: 1, date: 1 }, { unique: true });

export const PlatformData = mongoose.model("PlatformData", platformDataSchema);
export const PlatformSnapshot = mongoose.model("PlatformSnapshot", snapshotSchema);
