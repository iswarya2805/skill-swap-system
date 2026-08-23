const express = require("express");
const protect = require("../middleware/authMiddleware");
const { createCheckoutIntent, verifyCheckoutPayment } = require("../controllers/paidSessionController");

const router = express.Router();
router.post("/:mentorId/checkout-intent", protect, createCheckoutIntent);
router.post("/verify-payment", protect, verifyCheckoutPayment);
module.exports = router;
