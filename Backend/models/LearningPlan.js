const mongoose = require("mongoose");

const learningPlanSchema = new mongoose.Schema(
  {
    swap: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Swap",
      required: true,
      unique: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true
    },

    description: {
      type: String
    },

    goals: [
      {
        title: String,
        description: String,
        videoUrl: String,
        uploadedVideo: {
          fileName: String,
          url: String,
          mimeType: String
        },
        notes: [
          {
            fileName: String,
            url: String,
            mimeType: String
          }
        ],
        completed: {
          type: Boolean,
          default: false
        }
      }
    ],

    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LearningPlan", learningPlanSchema);
