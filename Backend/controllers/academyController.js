const TutorLearningSession = require("../models/TutorLearningSession");
const { createOrder, verifyPayment } = require("../utils/razorpay");

const learnerId = (req) => String(req.user._id);
const lessonKey = (lesson, index) => `lesson:${lesson.order || index + 1}`;
const unitKey = (type, index) => `${type}:${index}`;
const ratingFor = (session) => {
  const ratings = (session.enrollments || []).flatMap((enrollment) => (enrollment.submissions || []).map((submission) => submission.feedback?.rating).filter(Boolean));
  return { rating: ratings.length ? Number((ratings.reduce((total, rating) => total + rating, 0) / ratings.length).toFixed(1)) : null, ratingCount: ratings.length };
};
const summary = (session) => ({ _id: session._id, title: session.title, skill: session.skill, description: session.description, level: session.level, thumbnail: session.thumbnail, accessType: session.accessType, price: session.price, tutor: session.tutor, learners: session.enrollments?.length || 0, modules: session.modules || [], ...ratingFor(session) });
const calculateProgress = (session, enrollment) => {
  const modules = session.modules || [];
  const lessons = session.lessons || [];
  const tasks = [...(session.tasks || []), ...(session.projects || [])];
  const quizzes = session.quizzes || [];
  const total = modules.length + lessons.length + tasks.length + quizzes.length;
  if (!total) return 0;
  const done = modules.filter((_, index) => enrollment.completedLessons.includes(unitKey("module", index))).length
    + lessons.filter((lesson, index) => enrollment.completedLessons.includes(lessonKey(lesson, index))).length
    + tasks.filter((_, index) => enrollment.completedTasks.includes(unitKey("task", index))).length
    + quizzes.filter((_, index) => enrollment.completedQuizzes.includes(unitKey("quiz", index))).length;
  return Math.round((done / total) * 100);
};
const enrolled = (session, req) => session.enrollments?.find((item) => String(item.learner) === learnerId(req));

exports.listCourses = async (_req, res) => {
  try {
    // Tutor drafts are available in Learning Academy as soon as they are saved.
    // The tutor account must still be approved and active.
    const courses = await TutorLearningSession.find().populate({ path: "tutor", match: { isApproved: true, isBlocked: false }, select: "name bio expertise profileImage" }).sort({ updatedAt: -1 });
    res.json(courses.filter((course) => course.tutor).map(summary));
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.coursePreview = async (req, res) => {
  try {
    const course = await TutorLearningSession.findById(req.params.id).populate("tutor", "name bio expertise profileImage isApproved isBlocked");
    if (!course || !course.tutor?.isApproved || course.tutor.isBlocked) return res.status(404).json({ message: "Course not found" });
    const enrollment = enrolled(course, req);
    res.json({ course: summary(course), enrolled: Boolean(enrollment) && enrollment.paymentStatus !== "pending_payment", enrollment: enrollment ? { progress: enrollment.progress, status: enrollment.status, paymentStatus: enrollment.paymentStatus } : null });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.enroll = async (req, res) => {
  try {
    const course = await TutorLearningSession.findById(req.params.id).populate("tutor", "isApproved isBlocked");
    if (!course || !course.tutor?.isApproved || course.tutor.isBlocked) return res.status(404).json({ message: "Course not found" });
    if (course.accessType === "paid") return res.status(402).json({ message: "This is a paid course. Continue to payment to enroll." });
    let enrollment = enrolled(course, req);
    if (!enrollment) { course.enrollments.push({ learner: req.user._id }); enrollment = course.enrollments[course.enrollments.length - 1]; await course.save(); }
    res.status(201).json({ message: "You are enrolled. The course has been added to My Learning.", courseId: course._id, enrollment: { progress: enrollment.progress, status: enrollment.status } });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.createCheckoutIntent = async (req, res) => {
  try {
    const course = await TutorLearningSession.findById(req.params.id).populate("tutor", "isApproved isBlocked");
    if (!course || !course.tutor?.isApproved || course.tutor.isBlocked) return res.status(404).json({ message: "Course not found" });
    if (course.accessType !== "paid" || !course.price) return res.status(400).json({ message: "This course does not require payment." });
    let enrollment = enrolled(course, req);
    if (enrollment?.paymentStatus === "paid") return res.status(409).json({ message: "You are already enrolled in this course." });
    if (!enrollment) { course.enrollments.push({ learner: req.user._id, status: "pending_payment", paymentStatus: "pending_payment" }); enrollment = course.enrollments[course.enrollments.length - 1]; }
    const order = await createOrder({ amount: course.price, receipt: `course_${course._id}_${req.user._id}`, notes: { courseId: String(course._id), learnerId: String(req.user._id) } });
    enrollment.providerOrderId = order.id;
    await course.save();
    res.status(201).json({ keyId: process.env.RAZORPAY_KEY_ID, order, payment: { course: course.title, amount: course.price, provider: "razorpay" } });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.verifyCheckoutPayment = async (req, res) => {
  try {
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
    if (!orderId || !paymentId || !signature) return res.status(400).json({ message: "Incomplete Razorpay payment details." });
    if (!verifyPayment({ orderId, paymentId, signature })) return res.status(400).json({ message: "Payment verification failed." });
    const course = await TutorLearningSession.findOne({ _id: req.params.id, "enrollments.learner": req.user._id });
    if (!course) return res.status(404).json({ message: "Payment order not found." });
    const enrollment = enrolled(course, req);
    if (!enrollment || enrollment.providerOrderId !== orderId) return res.status(404).json({ message: "Payment order not found." });
    enrollment.paymentStatus = "paid"; enrollment.status = "active"; enrollment.amountPaid = course.price; enrollment.providerPaymentId = paymentId;
    await course.save();
    res.json({ message: "Payment verified. You are enrolled.", courseId: course._id });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.myLearning = async (req, res) => {
  try {
    const courses = await TutorLearningSession.find({ "enrollments.learner": req.user._id }).populate("tutor", "name bio profileImage").sort({ updatedAt: -1 });
    const data = courses.filter((course) => enrolled(course, req)?.paymentStatus !== "pending_payment").map((course) => { const enrollment = enrolled(course, req); const lessons = course.lessons || []; const currentIndex = lessons.findIndex((lesson, index) => !enrollment.completedLessons.includes(lessonKey(lesson, index))); return { ...summary(course), progress: enrollment.progress, status: enrollment.status, currentLesson: currentIndex >= 0 ? lessons[currentIndex]?.title : null, nextLesson: currentIndex >= 0 ? lessons[currentIndex + 1]?.title || null : null }; });
    const active = data.filter((course) => course.status !== "completed");
    const completed = data.filter((course) => course.status === "completed");
    const overallProgress = data.length ? Math.round(data.reduce((sum, course) => sum + course.progress, 0) / data.length) : 0;
    res.json({ courses: data, active: active.length, completed: completed.length, overallProgress });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.liveSessions = async (req, res) => {
  try {
    const courses = await TutorLearningSession.find({ "enrollments.learner": req.user._id }).populate("tutor", "name profileImage");
    const sessions = courses.flatMap((course) => { const enrollment = enrolled(course, req); return (enrollment?.liveSessions || []).map((liveSession) => ({ _id: liveSession._id, courseId: course._id, courseTitle: course.title, skill: course.skill, tutor: course.tutor, ...liveSession.toObject() })); }).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
    res.json(sessions);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.courseLearning = async (req, res) => {
  try {
    const course = await TutorLearningSession.findOne({ _id: req.params.id, "enrollments.learner": req.user._id }).populate("tutor", "name bio expertise profileImage");
    if (!course || enrolled(course, req)?.paymentStatus === "pending_payment") return res.status(404).json({ message: "Enroll in this course before opening its learning content." });
    const enrollment = enrolled(course, req);
    const modules = (course.modules || []).map((module, index) => ({ title: module.title, description: module.description, order: module.order, key: unitKey("module", index), completed: enrollment.completedLessons.includes(unitKey("module", index)) }));
    const lessons = (course.lessons || []).map((lesson, index) => ({ title: lesson.title, description: lesson.description, order: lesson.order, moduleTitle: lesson.moduleTitle, videos: lesson.videos || [], images: lesson.images || [], notes: lesson.notes || [], key: lessonKey(lesson, index), completed: enrollment.completedLessons.includes(lessonKey(lesson, index)) }));
    const tasks = [...(course.tasks || []), ...(course.projects || [])].map((title, index) => ({ title, key: unitKey("task", index), completed: enrollment.completedTasks.includes(unitKey("task", index)) }));
    const quizzes = (course.quizzes || []).map((title, index) => ({ title, key: unitKey("quiz", index), completed: enrollment.completedQuizzes.includes(unitKey("quiz", index)) }));
    const currentIndex = lessons.findIndex((lesson) => !lesson.completed);
    res.json({ course: { ...summary(course), videos: course.videos, images: course.images, notes: course.notes, modules, lessons, tasks, quizzes }, enrollment: { progress: enrollment.progress, status: enrollment.status, submissions: enrollment.submissions }, currentLesson: currentIndex >= 0 ? lessons[currentIndex] : null, nextLesson: currentIndex >= 0 ? lessons[currentIndex + 1] || null : null });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.completeUnit = async (req, res) => {
  try {
    const { type, key } = req.body;
    if (!["module", "lesson", "task", "quiz"].includes(type) || !key) return res.status(400).json({ message: "A valid course item is required." });
    const course = await TutorLearningSession.findOne({ _id: req.params.id, "enrollments.learner": req.user._id });
    if (!course) return res.status(404).json({ message: "Course enrollment not found." });
    const enrollment = enrolled(course, req);
    const field = type === "module" || type === "lesson" ? "completedLessons" : type === "task" ? "completedTasks" : "completedQuizzes";
    if (!enrollment[field].includes(key)) enrollment[field].push(key);
    enrollment.progress = calculateProgress(course, enrollment);
    if (enrollment.progress === 100) enrollment.status = "completed";
    await course.save();
    res.json({ message: enrollment.status === "completed" ? "Course completed!" : "Learning progress updated.", progress: enrollment.progress, status: enrollment.status });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.submitWork = async (req, res) => {
  try {
    const course = await TutorLearningSession.findOne({ _id: req.params.id, "enrollments.learner": req.user._id });
    if (!course) return res.status(404).json({ message: "Course enrollment not found." });
    if (!req.body.title?.trim() || (!req.body.workLink?.trim() && !req.body.notes?.trim())) return res.status(400).json({ message: "Add a task name and either a work link or notes." });
    const enrollment = enrolled(course, req);
    enrollment.submissions.push({ title: req.body.title.trim(), workLink: req.body.workLink?.trim() || "", notes: req.body.notes?.trim() || "" });
    await course.save();
    res.status(201).json({ message: "Work submitted for tutor review." });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
