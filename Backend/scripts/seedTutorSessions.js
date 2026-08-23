require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Tutor = require("../models/Tutor");
const TutorLearningSession = require("../models/TutorLearningSession");

const uploadsDirectory = path.join(__dirname, "..", "uploads");

function makePdf(lines) {
  const text = lines.map((line, index) => `BT /F1 ${index === 0 ? 20 : 12} Tf 50 ${760 - index * 28} Td (${line.replace(/[()\\]/g, "\\$&")}) Tj ET`).join("\n");
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>", `<< /Length ${Buffer.byteLength(text)} >>\nstream\n${text}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let pdf = "%PDF-1.4\n"; const offsets = [0];
  objects.forEach((object, index) => { offsets.push(Buffer.byteLength(pdf)); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = Buffer.byteLength(pdf); pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

function saveMaterial(filename, contents) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
  fs.writeFileSync(path.join(uploadsDirectory, filename), contents);
  return `/uploads/${filename}`;
}

const resource = (title, url, type) => ({ title, url, type });
const lesson = (moduleTitle, title, order) => ({ moduleTitle, title, order });

async function seedTutorSessions() {
  await mongoose.connect(process.env.MONGO_URI);
  const password = await bcrypt.hash("TutorDemo@2026", 10);
  let tutor = await Tutor.findOne({ email: "tutor@skillswap.demo" });
  if (!tutor) tutor = await Tutor.create({ name: "Aarav Tutor", email: "tutor@skillswap.demo", password, expertise: ["React", "Node.js"], isApproved: true });
  tutor.isApproved = true; tutor.isBlocked = false; await tutor.save();

  const reactPdf = saveMaterial("react-learning-roadmap.pdf", makePdf(["React Learning Roadmap", "1. JSX and components", "2. Props and state", "3. Hooks and effects", "4. Build and deploy a project"]));
  const reactNotes = saveMaterial("react-component-notes.txt", "React component notes\n\nUse small reusable components. Keep state close to where it is used. Use props for data flow.");
  const nodePdf = saveMaterial("node-api-roadmap.pdf", makePdf(["Node.js API Learning Roadmap", "1. Node runtime and modules", "2. Express routes", "3. MongoDB models", "4. Authentication and deployment"]));
  const nodeNotes = saveMaterial("node-express-notes.txt", "Node.js and Express notes\n\nUse middleware for shared request logic. Keep routes thin and place business logic in controllers.");

  const sessions = [
    {
      tutor: tutor._id, skill: "React", title: "React Foundations: Build Modern Interfaces", description: "A structured React path from components to a finished responsive project.", level: "Beginner", accessType: "free", price: 0, isPublished: true,
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80",
      videos: [resource("React tutorial", "https://www.youtube.com/watch?v=bMknfKXIFA8", "video")], images: [resource("Component diagram", "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80", "image")], notes: [resource("React learning roadmap PDF", reactPdf, "note"), resource("React component notes", reactNotes, "note")],
      modules: ["React basics", "State and events", "Hooks and effects", "Project build"].map((title, index) => ({ title, order: index + 1 })),
      lessons: [lesson("React basics", "JSX, components, and props", 1), lesson("State and events", "Interactive UI with useState", 2), lesson("Hooks and effects", "Data fetching with useEffect", 3), lesson("Project build", "Create a responsive skill dashboard", 4)],
      tasks: ["Create three reusable React components", "Add state to a counter or form"], quizzes: ["What is the purpose of props?", "When should useEffect be used?"], projects: ["Build a responsive SkillSwap profile card"], enrollments: []
    },
    {
      tutor: tutor._id, skill: "Node.js", title: "Node.js API Bootcamp", description: "Build a secure backend API with Express, MongoDB, and authentication.", level: "Intermediate", accessType: "paid", price: 2000, isPublished: true,
      thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80",
      videos: [resource("Node.js beginner course", "https://www.youtube.com/watch?v=Oe421EPjeBE", "video")], images: [resource("Backend architecture", "https://images.unsplash.com/photo-1516116216624-53e697fedbea?auto=format&fit=crop&w=900&q=80", "image")], notes: [resource("Node API roadmap PDF", nodePdf, "note"), resource("Express controller notes", nodeNotes, "note")],
      modules: ["Node runtime", "Express APIs", "MongoDB data layer", "Authentication and deployment"].map((title, index) => ({ title, order: index + 1 })),
      lessons: [lesson("Node runtime", "Modules, npm, and environment variables", 1), lesson("Express APIs", "Routes, middleware, and controllers", 2), lesson("MongoDB data layer", "Mongoose schemas and queries", 3), lesson("Authentication and deployment", "JWT authentication and API deployment", 4)],
      tasks: ["Create GET and POST API endpoints", "Connect an Express API to MongoDB"], quizzes: ["What does middleware do in Express?", "Why use environment variables?"], projects: ["Build a secure skill-session REST API"], enrollments: []
    }
  ];
  for (const session of sessions) await TutorLearningSession.updateOne({ tutor: tutor._id, title: session.title }, { $set: session }, { upsert: true });
  await mongoose.disconnect();
  console.log("Created or updated 2 complete Tutor learning sessions with PDF and note resources.");
}

seedTutorSessions().catch((error) => { console.error(error); process.exit(1); });
