const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true,
      unique: true
    },

    password: {
      type: String,
      required: true
    },

    profileImage: {
      type: String,
      default: ""
    },

    bio: {
      type: String,
      default: ""
    },

    location: {
      type: String,
      default: ""
    },

    skillsOffered: [
      {
        type: String
      }
    ],

    skillsWanted: [
      {
        type: String
      }
    ],

    experienceLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner"
    },

    availability: {
      type: String,
      default: "Flexible"
    },

    isProfileCompleted: {
    type: Boolean,
    default: false
},
isBlocked: {
    type: Boolean,
    default: false
},

    isPremium: {
      type: Boolean,
      default: false
    },

    premiumUntil: {
      type: Date,
      default: null
    },

    isPaidMentor: {
      type: Boolean,
      default: false
    },

    paidSkill: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      price: { type: Number, default: 0 }
    },

    completedSkills: [
      {
        skill: { type: String, required: true },
        level: { type: String, default: "Beginner" },
        completedAt: { type: Date, default: Date.now },
        learningSession: { type: mongoose.Schema.Types.ObjectId, ref: "LearningSession" }
      }
    ],

    role: {
      type: String,
      default: "user"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", userSchema);
