import mongoose from "mongoose";

const { Schema } = mongoose;
const oid = (ref) => ({ type: Schema.Types.ObjectId, ref, required: true });

const contestSchema = new Schema(
  {
    platform: { type: String, enum: ["leetcode", "codeforces", "codechef"], required: true },
    externalId: { type: String, required: true },
    name: { type: String, required: true },
    startTime: { type: Date, required: true, index: true },
    durationMins: { type: Number, default: 0 },
    url: { type: String, default: "" },
    questions: [new Schema({ title: String, diff: String }, { _id: false })],
    totalParticipants: { type: Number, default: null },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);
contestSchema.index({ platform: 1, externalId: 1 }, { unique: true });

const rsvpSchema = new Schema(
  {
    contestId: oid("Contest"),
    userId: oid("User"),
    status: { type: String, enum: ["coming", "not_coming"], default: "coming" },
    reminded: { type: Boolean, default: false },
  },
  { timestamps: true }
);
rsvpSchema.index({ contestId: 1, userId: 1 }, { unique: true });

const resultSchema = new Schema(
  {
    contestId: oid("Contest"),
    userId: oid("User"),
    rank: { type: Number, default: null },
    score: { type: Number, default: null },
    problemsSolved: { type: Number, default: null },
    finishMins: { type: Number, default: null },
    rating: { type: Number, default: null },
    ratingChange: { type: Number, default: null },
  },
  { timestamps: true }
);
resultSchema.index({ contestId: 1, userId: 1 }, { unique: true });

export const Contest = mongoose.model("Contest", contestSchema);
export const ContestRsvp = mongoose.model("ContestRsvp", rsvpSchema);
export const ContestResult = mongoose.model("ContestResult", resultSchema);
