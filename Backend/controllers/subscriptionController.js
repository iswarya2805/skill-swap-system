const Subscription = require("../models/Subscription");
const { createOrder, verifyPayment } = require("../utils/razorpay");
const User = require("../models/User");

const PREMIUM_AMOUNT = Number(process.env.PREMIUM_MONTHLY_AMOUNT || 99);

exports.getMySubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ isPremium: req.user.isPremium, premiumUntil: req.user.premiumUntil, subscription });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createCheckoutIntent = async (req, res) => {
  try {
    const existingPending = await Subscription.findOne({ user: req.user._id, plan: "premium_monthly", status: "pending" }).sort({ createdAt: -1 });
    const subscription = existingPending || await Subscription.create({ user: req.user._id, amount: PREMIUM_AMOUNT, currency: "INR", status: "pending", provider: "razorpay" });
    const order = await createOrder({ amount: PREMIUM_AMOUNT, receipt: `premium_${subscription._id}`, notes: { subscriptionId: String(subscription._id), userId: String(req.user._id) } });
    subscription.providerOrderId = order.id;
    await subscription.save();
    res.status(201).json({ keyId: process.env.RAZORPAY_KEY_ID, order, subscription, checkout: { amount: PREMIUM_AMOUNT, currency: "INR", provider: "razorpay" } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.verifyCheckoutPayment = async (req, res) => {
  try {
    const { subscriptionId, razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
    if (!subscriptionId || !orderId || !paymentId || !signature) return res.status(400).json({ message: "Incomplete Razorpay payment details." });
    if (!verifyPayment({ orderId, paymentId, signature })) return res.status(400).json({ message: "Payment verification failed." });
    const subscription = await Subscription.findOne({ _id: subscriptionId, user: req.user._id, providerOrderId: orderId });
    if (!subscription) return res.status(404).json({ message: "Premium payment order not found." });
    const startsAt = new Date(); const endsAt = new Date(startsAt); endsAt.setMonth(endsAt.getMonth() + 1);
    subscription.status = "active"; subscription.providerPaymentId = paymentId; subscription.startsAt = startsAt; subscription.endsAt = endsAt; await subscription.save();
    await User.findByIdAndUpdate(req.user._id, { isPremium: true, premiumUntil: endsAt });
    res.json({ message: "Premium activated successfully.", premiumUntil: endsAt });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
