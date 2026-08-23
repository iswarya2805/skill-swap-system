const loadScript = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = resolve;
  script.onerror = () => reject(new Error("Unable to load Razorpay checkout."));
  document.body.appendChild(script);
});

export const openRazorpayCheckout = async ({ keyId, order, name = "SkillSwap", description, onSuccess }) => {
  await loadScript();
  const checkout = new window.Razorpay({ key: keyId, amount: order.amount, currency: order.currency, name, description, order_id: order.id, handler: onSuccess, theme: { color: "#5849ee" } });
  checkout.open();
};
