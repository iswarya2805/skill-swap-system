const mongoose = require("mongoose");

const swapSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    requesterSkill: {
      type: String,
      required: true
    },

    receiverSkill: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "active",
        "completed",
        "cancelled"
      ],
      default: "pending"
    },

    startedAt: {
      type: Date
    },

    completedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Swap", swapSchema);