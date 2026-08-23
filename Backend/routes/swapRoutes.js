const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  sendRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
} = require("../controllers/swapController");

router.post("/send", protect, sendRequest);

router.get("/sent", protect, getSentRequests);

router.get("/received", protect, getReceivedRequests);

router.put("/:id/accept", protect, acceptRequest);

router.put("/:id/reject", protect, rejectRequest);

module.exports = router;