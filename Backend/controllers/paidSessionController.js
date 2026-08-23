const User = require("../models/User");
const PaidSessionBooking = require("../models/PaidSessionBooking");
const { createOrder, verifyPayment } = require("../utils/razorpay");

exports.createCheckoutIntent = async (req, res) => {
  try {
    const mentor = await User.findById(req.params.mentorId);
    if (!mentor || !mentor.isPaidMentor || !mentor.paidSkill?.price) {
      return res.status(404).json({ message: "This paid skill is not available." });
    }
    if (mentor._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot book your own paid skill." });
    }
    const booking = await PaidSessionBooking.create({
      learner: req.user._id,
      mentor: mentor._id,
      skill: mentor.paidSkill.title,
      amount: mentor.paidSkill.price,
      status: "pending_payment",
      provider: "razorpay"
    });
    const order = await createOrder({ amount: booking.amount, receipt: `mentor_${booking._id}`, notes: { bookingId: String(booking._id) } });
    booking.providerOrderId = order.id;
    await booking.save();
    res.status(201).json({ keyId: process.env.RAZORPAY_KEY_ID, order, booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.verifyCheckoutPayment = async (req, res) => {
  try {
    const { bookingId, razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
    if (!verifyPayment({ orderId, paymentId, signature })) return res.status(400).json({ message: "Payment verification failed." });
    const booking = await PaidSessionBooking.findOne({ _id: bookingId, learner: req.user._id, providerOrderId: orderId });
    if (!booking) return res.status(404).json({ message: "Payment booking not found." });
    booking.status = "paid"; booking.providerPaymentId = paymentId; await booking.save();
    res.json({ message: "Payment verified. Your skill session is booked.", booking });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
