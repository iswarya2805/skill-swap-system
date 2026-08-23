const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  plan: { type: String, enum: ["premium_monthly"], default: "premium_monthly" },
  amount: { type: Number, required: true },
  currency: { type: String, default: "INR" },
  status: { type: String, enum: ["pending", "active", "cancelled", "expired"], default: "pending" },
  provider: { type: String, default: "razorpay" },
  providerOrderId: { type: String, default: "" },
  providerPaymentId: { type: String, default: "" },
  startsAt: { type: Date, default: null },
  endsAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model("Subscription", subscriptionSchema);
