import mongoose from "mongoose";

const { Schema } = mongoose;

const meetingSchema = new Schema(
  {
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, enum: ["contest", "mock", "other"], default: "other" },
    startTime: { type: Date, required: true },
    durationMin: { type: Number, default: 60 },
    meetLink: { type: String, default: "" },
    calendarEventId: { type: String, default: "" },
    linkedContest: { type: String, default: "", maxlength: 120 },
    agenda: { type: String, default: "", maxlength: 1000 },
    invited: [{ type: Schema.Types.ObjectId, ref: "User" }],
    attended: [{ type: Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    // null until someone writes the notes
    notes: {
      type: new Schema(
        {
          learned: { type: String, default: "", maxlength: 5000 },
          actionItems: [
            new Schema(
              { id: String, text: { type: String, maxlength: 300 }, assignee: { type: String, default: "" }, done: { type: Boolean, default: false } },
              { _id: false }
            ),
          ],
        },
        { _id: false }
      ),
      default: null,
    },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);
meetingSchema.index({ teamId: 1, startTime: -1 });

export const Meeting = mongoose.model("Meeting", meetingSchema);
