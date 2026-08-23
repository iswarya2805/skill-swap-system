const mongoose = require("mongoose");

const learningSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  skill: { type: String, required: true },
  level: { type: String, default: "Beginner" },
  tutorial: { type: mongoose.Schema.Types.ObjectId, ref: "Tutorial", default: null },
  tutorialComplete: { type: Boolean, default: false },
  practiceComplete: { type: Boolean, default: false },
  taskComplete: { type: Boolean, default: false },
  submission: { workLink: { type: String, default: "" }, notes: { type: String, default: "" }, submittedAt: { type: Date, default: null } },
  peerFeedback: { comment: { type: String, default: "" }, rating: { type: Number, min: 1, max: 5, default: null }, receivedAt: { type: Date, default: null } },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  status: { type: String, enum: ["active", "completed"], default: "active" },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

learningSessionSchema.index({ user: 1, skill: 1, status: 1 });
module.exports = mongoose.model("LearningSession", learningSessionSchema);
