const express = require("express");
const tutorMiddleware = require("../middleware/tutorMiddleware");
const controller = require("../controllers/tutorController");
const { tutorUpload } = require("../middleware/upload");

const router = express.Router();
router.post("/login", controller.loginTutor);
router.get("/profile", tutorMiddleware, controller.getTutorProfile);
router.put("/profile", tutorMiddleware, controller.updateTutorProfile);
router.get("/dashboard", tutorMiddleware, controller.getDashboard);
router.get("/learners", tutorMiddleware, controller.getLearners);
router.get("/sessions", tutorMiddleware, controller.getMySessions);
router.post("/sessions", tutorMiddleware, tutorUpload.fields([{ name: "thumbnail", maxCount: 1 }, { name: "materials", maxCount: 12 }]), controller.createSession);
router.put("/sessions/:id", tutorMiddleware, tutorUpload.fields([{ name: "thumbnail", maxCount: 1 }, { name: "materials", maxCount: 12 }]), controller.updateSession);
router.patch("/sessions/:id/publish", tutorMiddleware, controller.togglePublish);
router.delete("/sessions/:id", tutorMiddleware, controller.deleteSession);
router.put("/sessions/:sessionId/learners/:learnerId/submissions/:submissionId/feedback", tutorMiddleware, controller.giveSubmissionFeedback);
router.post("/sessions/:sessionId/learners/:learnerId/live-sessions", tutorMiddleware, controller.scheduleLiveSession);
module.exports = router;
