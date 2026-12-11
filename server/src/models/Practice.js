import mongoose from "mongoose";

const { Schema } = mongoose;
const oid = (ref) => ({ type: Schema.Types.ObjectId, ref, required: true });

// Contest post-mortem: written by the member, per question (self-reported)
const postMortemSchema = new Schema(
  {
    contestId: oid("Contest"),
    userId: oid("User"),
    teamId: oid("Team"),
    questions: [
      new Schema(
        {
          solved: Boolean,
          minutes: { type: Number, default: null },
          stuck: { type: String, default: "" },
          note: { type: String, default: "", maxlength: 1000 },
          revise: { type: Boolean, default: false },
        },
        { _id: false }
      ),
    ],
    went: { type: String, default: "", maxlength: 2000 },
    practise: [String],
    practiseNote: { type: String, default: "", maxlength: 2000 },
    postedAt: { type: Date, default: Date.now },
    late: { type: Boolean, default: false },
  },
  { timestamps: true }
);
postMortemSchema.index({ contestId: 1, userId: 1 }, { unique: true });

// Unfinished post-mortem, visible only to its author
const draftSchema = new Schema(
  { contestId: oid("Contest"), userId: oid("User"), data: { type: Schema.Types.Mixed, default: {} } },
  { timestamps: true }
);
draftSchema.index({ contestId: 1, userId: 1 }, { unique: true });

const revisionSchema = new Schema(
  {
    userId: oid("User"),
    title: { type: String, required: true, maxlength: 200 },
    url: { type: String, default: "" },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard", ""], default: "" },
    topics: [String],
    source: { type: String, enum: ["potd", "contest", "manual", "doubt"], default: "manual" },
    reason: { type: String, default: "", maxlength: 300 },
    sourceKey: { type: String, default: "" }, // dedupe key e.g. "potd:2026-11-24"
    addedAt: { type: Date, default: Date.now },
    revised: { type: Boolean, default: false },
    revisedAt: { type: Date, default: null },
  },
  { timestamps: true }
);
revisionSchema.index({ userId: 1, sourceKey: 1 });

const noteSchema = new Schema(
  {
    userId: oid("User"),
    title: { type: String, required: true, maxlength: 150 },
    topic: { type: String, default: "", maxlength: 60 },
    body: { type: String, default: "", maxlength: 10000 },
    pinned: { type: Boolean, default: false },
    fromPotd: { type: Boolean, default: false },
  },
  { timestamps: true }
);
noteSchema.index({ userId: 1, updatedAt: -1 });

// (not used by the current frontend, kept for the weekly job)
const goalSchema = new Schema(
  {
    userId: oid("User"),
    teamId: oid("Team"),
    weekStart: { type: String, required: true },
    targets: {
      problems: { type: Number, default: 0 },
      potdDays: { type: Number, default: 0 },
      contests: { type: Number, default: 0 },
    },
    achieved: { type: Boolean, default: false },
  },
  { timestamps: true }
);
goalSchema.index({ userId: 1, weekStart: 1 }, { unique: true });

export const PostMortem = mongoose.model("PostMortem", postMortemSchema);
export const ContestDraft = mongoose.model("ContestDraft", draftSchema);
export const RevisionItem = mongoose.model("RevisionItem", revisionSchema);
export const Note = mongoose.model("Note", noteSchema);
export const Goal = mongoose.model("Goal", goalSchema);
