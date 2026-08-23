const express = require("express");

const router = express.Router();

const {
  createLearningPlan,
  getLearningPlan,
  updateGoal,
  uploadGoalMaterial
} = require("../controllers/learningPlanController");

const protect = require("../middleware/authMiddleware");
const { lessonUpload } = require("../middleware/upload");

router.post("/", protect, createLearningPlan);

router.get("/:swapId", protect, getLearningPlan);

router.put(
  "/:planId/goals/:goalId",
  protect,
  updateGoal
);

router.post(
  "/:planId/goals/:goalId/material",
  protect,
  lessonUpload.fields([{ name: "video", maxCount: 1 }, { name: "notes", maxCount: 5 }]),
  uploadGoalMaterial
);

module.exports = router;
