const { getProgress } = require("../controllers/progresssController");

const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  markCompleted,
  getMyProgress,
} = require("../controllers/progressController");

router.post("/complete", protect, markCompleted);

router.get("/", protect, getMyProgress);
router.get("/:swapId", protect, getProgress);

module.exports = router;