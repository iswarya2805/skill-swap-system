const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema({ title: String, url: String, type: String }, { _id: false });
const lessonSchema = new mongoose.Schema({ title: String, description: String, order: Number, moduleTitle: String, videos: [resourceSchema], images: [resourceSchema], notes: [resourceSchema], tasks: [{ type: String }], quizzes: [{ type: String }], projects: [{ type: String }] }, { _id: false });
const moduleSchema = new mongoose.Schema({ title: String, description: String, order: Number }, { _id: false });
const submissionSchema = new mongoose.Schema({ title: String, workLink: String, notes: String, submittedAt: { type: Date, default: Date.now }, feedback: { comment: { type: String, default: "" }, rating: { type: Number, min: 1, max: 5, default: null }, reviewedAt: { type: Date, default: null } } }, { _id: true });
const liveSessionSchema = new mongoose.Schema({ title: { type: String, required: true }, meetingUrl: { type: String, required: true }, scheduledAt: { type: Date, required: true }, duration: { type: Number, default: 60 }, notes: { type: String, default: "" }, status: { type: String, default: "scheduled" } }, { _id: true });
const enrollmentSchema = new mongoose.Schema({ learner: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, progress: { type: Number, default: 0 }, status: { type: String, default: "active" }, paymentStatus: { type: String, enum: ["not_required", "pending_payment", "paid"], default: "not_required" }, amountPaid: { type: Number, default: 0 }, providerOrderId: { type: String, default: "" }, providerPaymentId: { type: String, default: "" }, completedLessons: [{ type: String }], completedTasks: [{ type: String }], completedQuizzes: [{ type: String }], submissions: [submissionSchema], liveSessions: [liveSessionSchema], enrolledAt: { type: Date, default: Date.now } }, { _id: false });

const tutorLearningSessionSchema = new mongoose.Schema({
  tutor: { type: mongoose.Schema.Types.ObjectId, ref: "Tutor", required: true },
  skill: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
  thumbnail: { type: String, default: "" },
  videos: [resourceSchema],
  images: [resourceSchema],
  notes: [resourceSchema],
  modules: [moduleSchema],
  lessons: [lessonSchema],
  tasks: [{ type: String }],
  quizzes: [{ type: String }],
  projects: [{ type: String }],
  accessType: { type: String, enum: ["free", "paid"], default: "free" },
  price: { type: Number, min: 0, default: 0 },
  isPublished: { type: Boolean, default: false },
  enrollments: [enrollmentSchema]
}, { timestamps: true });

module.exports = mongoose.model("TutorLearningSession", tutorLearningSessionSchema);
