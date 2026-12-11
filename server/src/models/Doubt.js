import mongoose from "mongoose";

const { Schema } = mongoose;

const doubtSchema = new Schema(
  {
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    source: { type: String, enum: ["potd", "contest", "other", "general"], default: "general" },
    problem: { type: new Schema({ name: String, url: String }, { _id: false }), default: null },
    tags: [{ type: String, trim: true }],
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    askedTo: { type: String, default: "all" }, // "all" or a member's user id
    status: { type: String, enum: ["open", "solved"], default: "open" },
    acceptedReplyId: { type: Schema.Types.ObjectId, ref: "DoubtReply", default: null },
    acceptedReplyAuthorId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    solvedAt: Date,
  },
  { timestamps: true }
);
doubtSchema.index({ teamId: 1, createdAt: -1 });

const replySchema = new Schema(
  {
    doubtId: { type: Schema.Types.ObjectId, ref: "Doubt", required: true, index: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, maxlength: 5000 },
  },
  { timestamps: true }
);

export const Doubt = mongoose.model("Doubt", doubtSchema);
export const DoubtReply = mongoose.model("DoubtReply", replySchema);
