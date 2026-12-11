import mongoose from "mongoose";

const { Schema } = mongoose;

const userBadgeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  key: { type: String, required: true },
  awardedAt: { type: Date, default: Date.now },
});
userBadgeSchema.index({ userId: 1, key: 1 }, { unique: true });

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, default: "" },
    link: { type: String, default: "" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);
notificationSchema.index({ userId: 1, createdAt: -1 });

const emailLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    to: String,
    subject: String,
    type: String,
    status: { type: String, enum: ["sent", "failed", "skipped"] },
    error: String,
  },
  { timestamps: true }
);

const activitySchema = new Schema(
  {
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    type: { type: String, required: true },
    text: { type: String, required: true },
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);
activitySchema.index({ teamId: 1, createdAt: -1 });

export const UserBadge = mongoose.model("UserBadge", userBadgeSchema);
export const Notification = mongoose.model("Notification", notificationSchema);
export const EmailLog = mongoose.model("EmailLog", emailLogSchema);
export const Activity = mongoose.model("Activity", activitySchema);
