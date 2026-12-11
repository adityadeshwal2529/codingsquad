import mongoose from "mongoose";
import { MAX_TEAM_MEMBERS } from "../config/constants.js";

const { Schema } = mongoose;

const teamSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    adminId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    inviteCode: { type: String, required: true, unique: true },
    maxMembers: { type: Number, default: MAX_TEAM_MEMBERS },
    penaltyWheelEnabled: { type: Boolean, default: false },
    // Wheel becomes active only when every member is in this list
    penaltyConsents: [{ type: Schema.Types.ObjectId, ref: "User" }],
    settings: {
      hideBottomRank: { type: Boolean, default: false },
      streakRule: { type: String, enum: ["soft", "strict"], default: "soft" },
    },
  },
  { timestamps: true }
);

const memberSchema = new Schema({
  teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true, index: true },
  // unique: a user can be in only one team
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  role: { type: String, enum: ["admin", "member"], default: "member" },
  joinedAt: { type: Date, default: Date.now },
});

export const Team = mongoose.model("Team", teamSchema);
export const TeamMember = mongoose.model("TeamMember", memberSchema);
