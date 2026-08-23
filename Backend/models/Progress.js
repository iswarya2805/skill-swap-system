const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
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

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    completedGoals: [
      {
        type: mongoose.Schema.Types.ObjectId
      }
    ],

    completedSessions: {
      type: Number,
      default: 0
    },

    totalSessions: {
      type: Number,
      default: 0
    },

    percentage: {
      type: Number,
      default: 0
    },

    notes: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Progress", progressSchema);