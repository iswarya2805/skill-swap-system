const express = require("express");
const protect = require("../middleware/authMiddleware");
const controller = require("../controllers/academyController");

const router = express.Router();
router.get("/courses", protect, controller.listCourses);
router.get("/my-learning", protect, controller.myLearning);
router.get("/live-sessions", protect, controller.liveSessions);
router.get("/courses/:id", protect, controller.coursePreview);
router.post("/courses/:id/enroll", protect, controller.enroll);
router.post("/courses/:id/checkout-intent", protect, controller.createCheckoutIntent);
router.post("/courses/:id/verify-payment", protect, controller.verifyCheckoutPayment);
router.get("/courses/:id/learning", protect, controller.courseLearning);
router.put("/courses/:id/complete", protect, controller.completeUnit);
router.post("/courses/:id/submissions", protect, controller.submitWork);
module.exports = router;
