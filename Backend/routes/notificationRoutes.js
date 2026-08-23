const express = require("express");
const protect = require("../middleware/authMiddleware");
const controller = require("../controllers/notificationController");
const router = express.Router();
router.get("/", protect, controller.getMyNotifications);
router.put("/:id/read", protect, controller.markRead);
module.exports = router;
