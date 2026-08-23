require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Tutor = require("../models/Tutor");

async function seedTutor() {
  await mongoose.connect(process.env.MONGO_URI);
  const password = await bcrypt.hash("TutorDemo@2026", 10);
  await Tutor.updateOne(
    { email: "tutor@skillswap.demo" },
    { $set: { name: "Dhanya Tutor", bio: "Technology and product learning mentor", expertise: ["React", "Node.js", "UI/UX Design"], role: "tutor", isApproved: true, isBlocked: false }, $setOnInsert: { password } },
    { upsert: true }
  );
  await mongoose.disconnect();
  console.log("Tutor demo account created or updated.");
}

seedTutor().catch((error) => { console.error(error); process.exit(1); });
