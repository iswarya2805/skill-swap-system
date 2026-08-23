const express = require("express");

const router = express.Router();

const {
  createSession,
  getSessions,
  completeSession
} = require("../controllers/sessionController");

const  protect  = require("../middleware/authMiddleware");

router.post("/", protect, createSession);

router.get("/:swapId", protect, getSessions);

router.put("/:id/complete", protect, completeSession);

module.exports = router;