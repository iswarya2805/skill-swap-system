const crypto = require("crypto");

const configured = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

const createOrder = async ({ amount, receipt, notes = {} }) => {
  if (!configured()) throw new Error("Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to Backend/.env.");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ amount: Math.round(Number(amount) * 100), currency: "INR", receipt: String(receipt).slice(0, 40), notes })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.description || "Unable to create Razorpay order.");
  return data;
};

const verifyPayment = ({ orderId, paymentId, signature }) => {
  if (!configured()) return false;
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  const received = Buffer.from(signature || "");
  const expectedBuffer = Buffer.from(expected);
  return received.length === expectedBuffer.length && crypto.timingSafeEqual(expectedBuffer, received);
};

module.exports = { configured, createOrder, verifyPayment };
