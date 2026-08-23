const mongoose = require("mongoose");

const tutorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  // Existing seeded tutors may not have a username. New registrations are
  // required to provide one by the registration controller.
  username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  bio: { type: String, default: "" },
  expertise: [{ type: String }],
  profileImage: { type: String, default: "" },
  isApproved: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  isPaidTutor: { type: Boolean, default: false },
  role: { type: String, default: "tutor" }
}, { timestamps: true });

module.exports = mongoose.model("Tutor", tutorSchema);
