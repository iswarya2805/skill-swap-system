const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Tutor = require("../models/Tutor");
const TutorLearningSession = require("../models/TutorLearningSession");
const Notification = require("../models/Notification");

const parseList = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (!value) return [];
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.filter(Boolean) : []; }
  catch { return String(value).split("\n").map((item) => item.trim()).filter(Boolean); }
};
const toResources = (urls, type) => parseList(urls).map((url) => ({ title: url.split("/").pop() || type, url, type }));
const fileResource = (file, type) => ({ title: file.originalname, url: `/uploads/${file.filename}`, type });
const toLessons = (value) => parseList(value).map((entry, index) => {
  if (typeof entry !== "string") return { ...entry, order: index + 1 };
  const [moduleTitle, title] = entry.includes("::") ? entry.split("::") : ["", entry];
  return { moduleTitle: moduleTitle.trim(), title: title.trim(), order: index + 1 };
});
const buildSessionData = (body, files, existing = {}) => {
  const uploaded = files?.materials || [];
  const videos = [...toResources(body.videoLinks, "video"), ...uploaded.filter((file) => file.mimetype.startsWith("video/")).map((file) => fileResource(file, "video"))];
  const images = [...toResources(body.imageLinks, "image"), ...uploaded.filter((file) => file.mimetype.startsWith("image/")).map((file) => fileResource(file, "image"))];
  const notes = [...toResources(body.noteLinks, "note"), ...uploaded.filter((file) => !file.mimetype.startsWith("video/") && !file.mimetype.startsWith("image/")).map((file) => fileResource(file, "note"))];
  return {
    skill: body.skill?.trim(), title: body.title?.trim(), description: body.description?.trim() || "", level: body.level || "Beginner",
    thumbnail: files?.thumbnail?.[0] ? `/uploads/${files.thumbnail[0].filename}` : existing.thumbnail || "",
    videos, images, notes,
    modules: parseList(body.modules).map((title, index) => typeof title === "string" ? { title, order: index + 1 } : title),
    lessons: toLessons(body.lessons),
    tasks: parseList(body.tasks), quizzes: parseList(body.quizzes), projects: parseList(body.projects)
    ,accessType: body.accessType === "paid" ? "paid" : "free", price: body.accessType === "paid" ? Math.max(0, Number(body.price) || 0) : 0
  };
};

exports.loginTutor = async (req, res) => {
  try {
    const identity = req.body.email?.trim().toLowerCase();
    const tutor = await Tutor.findOne({ $or: [{ email: identity }, { username: identity }] });
    if (!tutor || !(await bcrypt.compare(req.body.password || "", tutor.password))) return res.status(400).json({ message: "Invalid tutor email or password" });
    if (tutor.isBlocked) return res.status(403).json({ message: "Your tutor account has been blocked." });
    if (!tutor.isApproved) return res.status(403).json({ message: "Your tutor account is awaiting Admin approval." });
    const token = jwt.sign({ id: tutor._id, role: "tutor" }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, tutor: { id: tutor._id, name: tutor.name, username: tutor.username, email: tutor.email, role: "tutor" } });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getTutorProfile = (req, res) => res.json(req.tutor);
exports.updateTutorProfile = async (req, res) => {
  try {
    const tutor = await Tutor.findById(req.tutor._id);
    tutor.name = req.body.name?.trim() || tutor.name;
    tutor.bio = req.body.bio?.trim() || "";
    tutor.expertise = parseList(req.body.expertise);
    await tutor.save();
    res.json({ message: "Tutor profile updated", tutor: { id: tutor._id, name: tutor.name, email: tutor.email, bio: tutor.bio, expertise: tutor.expertise } });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
exports.getDashboard = async (req, res) => {
  try {
    const sessions = await TutorLearningSession.find({ tutor: req.tutor._id });
    const enrollments = sessions.flatMap((session) => session.enrollments || []);
    const submissions = enrollments.flatMap((enrollment) => enrollment.submissions || []);
    const averageProgress = enrollments.length ? Math.round(enrollments.reduce((sum, enrollment) => sum + (enrollment.progress || 0), 0) / enrollments.length) : 0;
    const liveSessions = enrollments.reduce((total, enrollment) => total + (enrollment.liveSessions?.length || 0), 0);
    const resources = sessions.reduce((total, session) => total + (session.notes?.length || 0) + (session.videos?.length || 0) + (session.images?.length || 0), 0);
    res.json({ sessions: sessions.length, published: sessions.filter((session) => session.isPublished).length, learners: enrollments.length, liveSessions, resources, averageProgress, submissions: submissions.length, awaitingFeedback: submissions.filter((submission) => !submission.feedback?.reviewedAt).length });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
exports.getLearners = async (req, res) => {
  try {
    const sessions = await TutorLearningSession.find({ tutor: req.tutor._id }).populate("enrollments.learner", "name email profileImage");
    const learners = sessions.flatMap((session) => (session.enrollments || []).map((enrollment) => ({ sessionId: session._id, sessionTitle: session.title, skill: session.skill, learner: enrollment.learner, progress: enrollment.progress, status: enrollment.status, completedLessons: enrollment.completedLessons?.length || 0, completedTasks: enrollment.completedTasks?.length || 0, completedQuizzes: enrollment.completedQuizzes?.length || 0, submissions: enrollment.submissions || [], liveSessions: enrollment.liveSessions || [] })));
    res.json(learners);
  } catch (error) { res.status(500).json({ message: error.message }); }
};
exports.scheduleLiveSession = async (req, res) => {
  try {
    const { title, meetingUrl, scheduledAt, duration, notes } = req.body;
    if (!title?.trim() || !meetingUrl?.trim() || !scheduledAt) return res.status(400).json({ message: "Title, Google Meet link, and time are required." });
    if (!/^https:\/\/meet\.google\.com\//i.test(meetingUrl.trim())) return res.status(400).json({ message: "Use a valid Google Meet link." });
    const session = await TutorLearningSession.findOne({ _id: req.params.sessionId, tutor: req.tutor._id });
    if (!session) return res.status(404).json({ message: "Tutor course not found." });
    const enrollment = session.enrollments.find((item) => String(item.learner) === req.params.learnerId);
    if (!enrollment) return res.status(404).json({ message: "Learner enrollment not found." });
    enrollment.liveSessions.push({ title: title.trim(), meetingUrl: meetingUrl.trim(), scheduledAt: new Date(scheduledAt), duration: Number(duration) || 60, notes: notes?.trim() || "" });
    await session.save();
    const liveSession = enrollment.liveSessions[enrollment.liveSessions.length - 1];
    await Notification.create({ user: enrollment.learner, title: "New Google Meet session scheduled", message: `${session.title}: ${title.trim()} is scheduled for ${liveSession.scheduledAt.toLocaleString()}.`, link: "/academy/notifications", details: { courseTitle: session.title, tutorName: req.tutor.name, meetingUrl: meetingUrl.trim(), scheduledAt: liveSession.scheduledAt, duration: liveSession.duration, notes: notes?.trim() || "" } });
    res.status(201).json({ message: "Google Meet session scheduled and the learner has been notified.", liveSession });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
exports.getMySessions = async (req, res) => { try { res.json(await TutorLearningSession.find({ tutor: req.tutor._id }).populate("enrollments.learner", "name email profileImage").sort({ updatedAt: -1 })); } catch (error) { res.status(500).json({ message: error.message }); } };
exports.createSession = async (req, res) => {
  try { const data = buildSessionData(req.body, req.files); if (!data.skill || !data.title) return res.status(400).json({ message: "Skill and title are required" }); if (data.accessType === "paid" && !req.tutor.isPaidTutor) return res.status(403).json({ message: "Your tutor account is not approved for paid courses." }); if (data.accessType === "paid" && data.price < 1) return res.status(400).json({ message: "A paid course must have a price of at least ₹1." }); const session = await TutorLearningSession.create({ ...data, tutor: req.tutor._id }); res.status(201).json({ message: "Learning session saved as draft", session }); } catch (error) { res.status(500).json({ message: error.message }); }
};
exports.updateSession = async (req, res) => {
  try { const session = await TutorLearningSession.findOne({ _id: req.params.id, tutor: req.tutor._id }); if (!session) return res.status(404).json({ message: "Tutor learning session not found" }); const data = buildSessionData(req.body, req.files, session); if (!data.skill || !data.title) return res.status(400).json({ message: "Skill and title are required" }); if (data.accessType === "paid" && !req.tutor.isPaidTutor) return res.status(403).json({ message: "Your tutor account is not approved for paid courses." }); if (data.accessType === "paid" && data.price < 1) return res.status(400).json({ message: "A paid course must have a price of at least ₹1." }); Object.assign(session, data); await session.save(); res.json({ message: "Learning session updated", session }); } catch (error) { res.status(500).json({ message: error.message }); }
};
exports.togglePublish = async (req, res) => { try { const session = await TutorLearningSession.findOne({ _id: req.params.id, tutor: req.tutor._id }); if (!session) return res.status(404).json({ message: "Tutor learning session not found" }); session.isPublished = !session.isPublished; await session.save(); res.json({ message: session.isPublished ? "Learning session published" : "Learning session unpublished", session }); } catch (error) { res.status(500).json({ message: error.message }); } };
exports.deleteSession = async (req, res) => { try { const session = await TutorLearningSession.findOneAndDelete({ _id: req.params.id, tutor: req.tutor._id }); if (!session) return res.status(404).json({ message: "Tutor learning session not found" }); res.json({ message: "Learning session deleted" }); } catch (error) { res.status(500).json({ message: error.message }); } };
exports.giveSubmissionFeedback = async (req, res) => {
  try {
    const session = await TutorLearningSession.findOne({ _id: req.params.sessionId, tutor: req.tutor._id });
    if (!session) return res.status(404).json({ message: "Tutor learning session not found" });
    const enrollment = session.enrollments.find((item) => item.learner.toString() === req.params.learnerId);
    const submission = enrollment?.submissions.id(req.params.submissionId);
    if (!submission) return res.status(404).json({ message: "Learner submission not found" });
    if (!req.body.comment?.trim() || !Number.isInteger(Number(req.body.rating)) || Number(req.body.rating) < 1 || Number(req.body.rating) > 5) return res.status(400).json({ message: "Add feedback and a rating from 1 to 5." });
    submission.feedback = { comment: req.body.comment.trim(), rating: Number(req.body.rating), reviewedAt: new Date() };
    await session.save();
    res.json({ message: "Learner feedback saved", session });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
