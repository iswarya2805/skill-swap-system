const express = require("express");
const protect = require("../middleware/authMiddleware");
const { getMySubscription, createCheckoutIntent, verifyCheckoutPayment } = require("../controllers/subscriptionController");

const router = express.Router();
router.get("/me", protect, getMySubscription);
router.post("/checkout-intent", protect, createCheckoutIntent);
router.post("/verify-payment", protect, verifyCheckoutPayment);

module.exports = router;
