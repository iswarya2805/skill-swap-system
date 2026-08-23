const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    swap: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Swap",
      required: true
    },

    learningPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LearningPlan"
    },

    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true
    },

    description: String,

    date: {
      type: Date,
      required: true
    },

    duration: {
      type: Number,
      default: 60
    },

    meetingLink: String,

    status: {
      type: String,
      enum: ["scheduled", "ongoing", "completed", "cancelled"],
      default: "scheduled"
    },

    completedAt: Date
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", sessionSchema);