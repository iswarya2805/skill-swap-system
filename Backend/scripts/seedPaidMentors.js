require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const User = require("../models/User");

const mentors = [
  { name: "Meera Nair", email: "meera.mentor@skillswap.demo", location: "Bengaluru", experienceLevel: "Advanced", availability: "Weekends", skillsOffered: ["Product Photography", "Photo Editing"], skillsWanted: ["Storytelling"], paidSkill: { title: "Product Photography Mentorship", description: "A hands-on session for lighting, product composition, and editing workflow.", price: 2000 } },
  { name: "Rahul Menon", email: "rahul.mentor@skillswap.demo", location: "Kochi", experienceLevel: "Advanced", availability: "Evenings", skillsOffered: ["Financial Modeling", "Excel Dashboards"], skillsWanted: ["Public Speaking"], paidSkill: { title: "Financial Modeling Bootcamp", description: "Build a practical business model and learn professional spreadsheet techniques.", price: 2000 } },
  { name: "Ananya Shah", email: "ananya.mentor@skillswap.demo", location: "Mumbai", experienceLevel: "Advanced", availability: "Weekdays", skillsOffered: ["Public Speaking", "Negotiation"], skillsWanted: ["Video Editing"], paidSkill: { title: "Public Speaking Coaching", description: "Improve your confidence, structure, and delivery for presentations.", price: 2000 } }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const password = await bcrypt.hash("DemoMentor@2026", 10);
  for (const mentor of mentors) {
    await User.updateOne(
      { email: mentor.email },
      { $set: { ...mentor, isPaidMentor: true, isProfileCompleted: true }, $setOnInsert: { password, role: "user" } },
      { upsert: true }
    );
  }
  console.log("Created or updated 3 paid mentor profiles.");
  await mongoose.disconnect();
}

seed().catch((error) => { console.error(error); process.exit(1); });
