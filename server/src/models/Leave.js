import mongoose from "mongoose";

const { Schema } = mongoose;
const oid = (ref) => ({ type: Schema.Types.ObjectId, ref, required: true });

const leaveRequestSchema = new Schema(
  {
    userId: oid("User"),
    teamId: oid("Team"),
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    days: { type: Number, required: true },
    reason: { type: String, required: true, maxlength: 300 },
    status: { type: String, enum: ["pending", "approved", "rejected", "cancelled"], default: "pending" },
    deadline: { type: Date, required: true },
    eligibleVoters: { type: Number, required: true },
    requiredApprovals: { type: Number, required: true },
    decidedAt: Date,
  },
  { timestamps: true }
);
leaveRequestSchema.index({ teamId: 1, createdAt: -1 });
leaveRequestSchema.index({ status: 1, deadline: 1 });

const leaveVoteSchema = new Schema(
  {
    requestId: oid("LeaveRequest"),
    voterId: oid("User"),
    decision: { type: String, enum: ["approve", "reject"], required: true },
    rejectReason: { type: String, default: "", maxlength: 300 },
  },
  { timestamps: true }
);
leaveVoteSchema.index({ requestId: 1, voterId: 1 }, { unique: true });

const teamLeaveSchema = new Schema(
  {
    teamId: oid("Team"),
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    createdBy: oid("User"),
  },
  { timestamps: true }
);

export const LeaveRequest = mongoose.model("LeaveRequest", leaveRequestSchema);
export const LeaveVote = mongoose.model("LeaveVote", leaveVoteSchema);
export const TeamLeave = mongoose.model("TeamLeave", teamLeaveSchema);
