import { useEffect, useState } from "react";
import { FaCheckCircle, FaCrown } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import { openRazorpayCheckout } from "../services/razorpayCheckout";
import "./Premium.css";

const benefits = ["Premium member badge on your profile", "Priority visibility in skill discovery", "Unlock premium skill sessions", "Early access to new learning tools"];

function Premium() {
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadStatus = async () => {
    try { const { data } = await API.get("/subscriptions/me"); setStatus(data); }
    catch { setMessage("Unable to load your subscription status."); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadStatus(); }, []);

  const prepareCheckout = async () => {
    setCreating(true);
    setMessage("");
    try {
      const { data } = await API.post("/subscriptions/checkout-intent");
      await openRazorpayCheckout({
        keyId: data.keyId,
        order: data.order,
        name: "SkillSwap Premium",
        description: "Monthly Premium membership",
        onSuccess: async (payment) => {
          setCreating(true);
          setMessage("Verifying your payment…");
          try {
            const { data: verification } = await API.post("/subscriptions/verify-payment", {
              subscriptionId: data.subscription._id,
              ...payment
            });
            setMessage(verification.message);
            await loadStatus();
          } catch (error) {
            setMessage(error.response?.data?.message || "Payment was received, but we could not verify it. Please contact support with your Razorpay payment ID.");
          } finally {
            setCreating(false);
          }
        }
      });
    } catch (error) {
      setMessage(error.response?.data?.message || error.message || "Unable to open Razorpay checkout.");
    } finally {
      setCreating(false);
    }
  };

  const isPremium = status?.isPremium;
  return <><Navbar /><main className="premium-page"><section className="premium-hero"><span><FaCrown /> SKILLSWAP PREMIUM</span><h1>Learn more. Connect faster.</h1><p>Premium gives serious learners greater visibility and access to future paid skill experiences.</p></section><section className="premium-plan"><div className="premium-plan-intro"><span className="premium-plan-label">MONTHLY MEMBERSHIP</span><h2>SkillSwap Premium</h2><p>One simple plan for learners and experts who want more from every swap.</p><ul>{benefits.map((benefit) => <li key={benefit}><FaCheckCircle />{benefit}</li>)}</ul></div><div className="premium-price-card"><FaCrown /><small>STARTING AT</small><div><b>₹99</b><span>/ month</span></div><p>Cancel anytime. Secure payment will be handled by Razorpay.</p>{loading ? <button disabled>Checking membership…</button> : isPremium ? <button disabled><FaCheckCircle /> Premium active</button> : <button onClick={prepareCheckout} disabled={creating}>{creating ? "Preparing checkout…" : "Continue to secure payment"}</button>}{message && <p className="premium-message">{message}</p>}</div></section></main><Footer /></>;
}

export default Premium;
