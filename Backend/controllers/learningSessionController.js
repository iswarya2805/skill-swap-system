const LearningSession = require("../models/LearningSession");
const User = require("../models/User");
const Tutorial = require("../models/Tutorial");

const learningPaths = [
  { skill: "React", level: "Beginner", description: "Build responsive interfaces with components, state, and hooks.", task: "Create a small responsive React skill-card page." },
  { skill: "Node.js", level: "Beginner", description: "Learn server-side JavaScript, APIs, and Express basics.", task: "Build a small REST API with two endpoints." },
  { skill: "UI/UX Design", level: "Beginner", description: "Learn layout, visual hierarchy, and accessible interface design.", task: "Design a mobile-friendly dashboard wireframe." },
  { skill: "Data Analysis", level: "Beginner", description: "Explore data, calculate insights, and communicate findings.", task: "Create a short analysis report from a sample dataset." }
];

const calculateProgress = (session) => {
  const completed = [session.tutorialComplete, session.practiceComplete, session.taskComplete, Boolean(session.submission?.submittedAt), Boolean(session.peerFeedback?.receivedAt)].filter(Boolean).length;
  return completed * 20;
};

exports.getLearningPaths = (req, res) => res.json(learningPaths);

exports.getMyLearningSessions = async (req, res) => {
  try {
    const sessions = await LearningSession.find({ user: req.user._id }).populate("tutorial", "title videoUrl textTutorial").sort({ updatedAt: -1 });
    res.json(sessions);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.startLearningSession = async (req, res) => {
  try {
    const path = learningPaths.find((item) => item.skill === req.body.skill);
    if (!path) return res.status(400).json({ message: "Choose a skill from the available learning paths." });
    const existing = await LearningSession.findOne({ user: req.user._id, skill: path.skill, status: "active" });
    if (existing) return res.json({ message: "You already have an active learning session for this skill.", session: existing });
    const tutorial = await Tutorial.findOne({ skill: new RegExp(`^${path.skill}$`, "i") });
    const session = await LearningSession.create({ user: req.user._id, skill: path.skill, level: path.level, tutorial: tutorial?._id || null });
    res.status(201).json({ message: "Learning session started.", session });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getLearningSession = async (req, res) => {
  try {
    const session = await LearningSession.findOne({ _id: req.params.id, user: req.user._id }).populate("tutorial", "title videoUrl textTutorial description");
    if (!session) return res.status(404).json({ message: "Learning session not found." });
    const path = learningPaths.find((item) => item.skill === session.skill);
    res.json({ session, path });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.updateLearningStep = async (req, res) => {
  try {
    const session = await LearningSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Learning session not found." });
    const { step, value, workLink, notes, feedback, rating } = req.body;
    if (step === "tutorial") session.tutorialComplete = Boolean(value);
    else if (step === "practice") session.practiceComplete = Boolean(value);
    else if (step === "task") session.taskComplete = Boolean(value);
    else if (step === "submit") {
      if (!workLink?.trim() && !notes?.trim()) return res.status(400).json({ message: "Add your work link or a short submission note." });
      session.submission = { workLink: workLink?.trim() || "", notes: notes?.trim() || "", submittedAt: new Date() };
    } else if (step === "feedback") {
      if (!feedback?.trim() || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) return res.status(400).json({ message: "Add peer feedback and a rating from 1 to 5." });
      session.peerFeedback = { comment: feedback.trim(), rating: Number(rating), receivedAt: new Date() };
    } else return res.status(400).json({ message: "Unknown learning step." });

    session.progress = calculateProgress(session);
    if (session.progress === 100) {
      session.status = "completed";
      session.completedAt = new Date();
      await User.updateOne(
        { _id: req.user._id, "completedSkills.learningSession": { $ne: session._id } },
        { $push: { completedSkills: { skill: session.skill, level: session.level, completedAt: session.completedAt, learningSession: session._id } } }
      );
    }
    await session.save();
    res.json({ message: session.status === "completed" ? "Skill completed and added to your profile." : "Learning progress updated.", session });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
