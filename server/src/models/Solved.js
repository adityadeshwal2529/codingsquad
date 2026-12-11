import mongoose from "mongoose";

const { Schema } = mongoose;

// Every problem a member solved after joining (LeetCode does not give this list in one call,
// so the 4-hourly refresh collects recent accepted submissions)
const solvedSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  titleSlug: { type: String, required: true },
  title: String,
  difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
  topics: [String],
  solvedAt: { type: Date, required: true },
  source: { type: String, enum: ["potd", "contest", "practice"], default: "practice" },
});
solvedSchema.index({ userId: 1, titleSlug: 1 }, { unique: true });
solvedSchema.index({ userId: 1, solvedAt: -1 });

// Cache of problem details (difficulty, topics), shared by all members
const problemInfoSchema = new Schema({
  titleSlug: { type: String, required: true, unique: true },
  title: String,
  difficulty: { type: String, enum: ["easy", "medium", "hard"] },
  topics: [String],
});

export const SolvedProblem = mongoose.model("SolvedProblem", solvedSchema);
export const ProblemInfo = mongoose.model("ProblemInfo", problemInfoSchema);
