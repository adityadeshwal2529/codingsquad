import mongoose from "mongoose";
import { POTD_STATUS } from "../config/constants.js";

const { Schema } = mongoose;

const potdProblemSchema = new Schema(
  {
    date: { type: String, required: true, unique: true }, // LeetCode (UTC) date
    title: { type: String, required: true },
    titleSlug: String,
    frontendId: String,
    link: { type: String, required: true },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"] },
    topicTags: [String],
  },
  { timestamps: true }
);

// One submission per member per day (cannot be changed later)
const potdEntrySchema = new Schema(
  {
    potdId: { type: Schema.Types.ObjectId, ref: "PotdProblem", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    date: { type: String, required: true },
    status: { type: String, enum: Object.values(POTD_STATUS), required: true },
    approach: { type: String, default: "", maxlength: 5000 },
    code: { type: String, default: "", maxlength: 10000 },
    language: { type: String, default: "javascript" },
    timeTaken: { type: String, default: "" },
    privateNote: { type: String, default: "", maxlength: 2000 }, // only the author sees it (My Space)
  },
  { timestamps: true }
);
potdEntrySchema.index({ potdId: 1, userId: 1 }, { unique: true });
potdEntrySchema.index({ teamId: 1, userId: 1, date: 1 });
potdEntrySchema.index({ teamId: 1, date: 1 });

export const PotdProblem = mongoose.model("PotdProblem", potdProblemSchema);
export const PotdEntry = mongoose.model("PotdEntry", potdEntrySchema);
