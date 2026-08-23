const express = require("express");
const protect = require("../middleware/authMiddleware");
const controller = require("../controllers/learningSessionController");

const router = express.Router();
router.get("/paths", controller.getLearningPaths);
router.get("/mine", protect, controller.getMyLearningSessions);
router.post("/start", protect, controller.startLearningSession);
router.get("/:id", protect, controller.getLearningSession);
router.put("/:id/step", protect, controller.updateLearningStep);
module.exports = router;
