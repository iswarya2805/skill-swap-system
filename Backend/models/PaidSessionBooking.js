const mongoose = require("mongoose");

const paidSessionBookingSchema = new mongoose.Schema({
  learner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  skill: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: "INR" },
  status: { type: String, enum: ["pending_payment", "paid", "cancelled"], default: "pending_payment" },
  provider: { type: String, default: "razorpay" },
  providerOrderId: { type: String, default: "" },
  providerPaymentId: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("PaidSessionBooking", paidSessionBookingSchema);
