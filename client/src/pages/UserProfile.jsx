
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import { FaCrown, FaTimes } from "react-icons/fa";
import "./userProfile.css";

function UserProfile() {
  const { id } = useParams();

  const [user, setUser] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [creatingPayment, setCreatingPayment] = useState(false);

  const [swapData, setSwapData] = useState({
    senderSkill: "",
    receiverSkill: "",
    message: "",
  });

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await API.get(`/users/${id}`);
      setUser(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (e) => {
    setSwapData({
      ...swapData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (user.isPaidMentor) {
      setPaymentModalOpen(true);
      return;
    }

    try {
      const res = await API.post("/swaps/send", {
        receiver: id,
        senderSkill: swapData.senderSkill,
        receiverSkill: swapData.receiverSkill,
        message: swapData.message,
      });

      alert(res.data.message);

      setSwapData({
        senderSkill: "",
        receiverSkill: "",
        message: "",
      });

    } catch (error) {
      alert(error.response?.data?.message || "Request Failed");
    }
  };

  const preparePaidBooking = async () => {
    setCreatingPayment(true);
    setPaymentMessage("");
    try {
      const { data } = await API.post(`/paid-sessions/${id}/checkout-intent`);
      setPaymentMessage(`${data.message} ₹${data.booking.amount} is reserved for ${data.booking.skill}.`);
    } catch (error) {
      setPaymentMessage(error.response?.data?.message || "Unable to prepare payment.");
    } finally {
      setCreatingPayment(false);
    }
  };

  if (!user) {
    return (
      <>
        <div className="profile-page">
          <Navbar />


          <div className="profile-container d-flex justify-content-center align-items-center">
            <div className="profile-card text-center">
              <h3 className="text-white">Loading...</h3>
            </div>
          </div>
        </div>

        <Footer />
      </>
    );
  }

  return (
    <>
      <div className="profile-page">
        <Navbar />



        <div className="container profile-container">

          {/* User Details */}

          <div className="profile-card mb-5">

            <div className="profile-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <h2 className="profile-name">
              {user.name} {user.isPaidMentor && <span className="profile-paid-badge"><FaCrown /> Paid mentor</span>}
            </h2>

            <p><strong>Email :</strong> {user.email}</p>

            <p><strong>Bio :</strong> {user.bio || "No bio available"}</p>

            <p><strong>Location :</strong> {user.location || "Not Added"}</p>

            <p><strong>Experience :</strong> {user.experienceLevel}</p>

            <p><strong>Availability :</strong> {user.availability}</p>

            <p>
              <strong>Skills Offered :</strong>{" "}
              {user.skillsOffered?.length
                ? user.skillsOffered.join(", ")
                : "No skills offered yet"}
            </p>

            <p>
              <strong>Skills Wanted :</strong>{" "}
              {user.skillsWanted?.length
                ? user.skillsWanted.join(", ")
                : "No skills wanted yet"}
            </p>

            {user.isPaidMentor && <div className="paid-skill-preview"><span><FaCrown /> PREMIUM SKILL</span><h3>{user.paidSkill?.title}</h3><p>{user.paidSkill?.description}</p><b>₹{user.paidSkill?.price?.toLocaleString("en-IN")} per session</b></div>}

          </div>

          {/* Send Request */}

          <div className="profile-card" id="swap-request"> 

            <h3 className="form-title">{user.isPaidMentor ? "Book a Paid Skill Session" : "Send Skill Swap Request"}</h3>

            <form onSubmit={handleSubmit}>

              <div className="mb-3">

                <label className="form-label">
                  Your Skill
                </label>

                <input
                  type="text"
                  className="profile-input"
                  name="senderSkill"
                  value={swapData.senderSkill}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="mb-3">

                <label className="form-label">
                  Skill You Want
                </label>

                <input
                  type="text"
                  className="profile-input"
                  name="receiverSkill"
                  value={swapData.receiverSkill}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="mb-4">

                <label className="form-label">
                  Message
                </label>

                <textarea
                  rows="4"
                  className="profile-input"
                  name="message"
                  value={swapData.message}
                  onChange={handleChange}
                />

              </div>

              <button className="profile-btn">
                {user.isPaidMentor ? `Continue to payment — ₹${user.paidSkill?.price?.toLocaleString("en-IN")}` : "Send Request"}
              </button>

            </form>

          </div>

        </div>

      </div>

      {paymentModalOpen && <div className="paid-modal-backdrop" onMouseDown={() => setPaymentModalOpen(false)}><div className="paid-modal" role="dialog" aria-modal="true" aria-labelledby="paid-session-title" onMouseDown={(event) => event.stopPropagation()}><button className="paid-modal-close" onClick={() => setPaymentModalOpen(false)} aria-label="Close payment preview"><FaTimes /></button><FaCrown className="paid-modal-icon" /><span>PAYMENT PREVIEW</span><h2 id="paid-session-title">{user.paidSkill?.title}</h2><p>Book a session with {user.name}. Razorpay will securely process this payment once it is connected.</p><div className="paid-modal-price"><small>SESSION PRICE</small><b>₹{user.paidSkill?.price?.toLocaleString("en-IN")}</b></div><button className="paid-modal-pay" onClick={preparePaidBooking} disabled={creatingPayment}>{creatingPayment ? "Preparing payment…" : "Continue to Razorpay"}</button>{paymentMessage && <p className="paid-modal-message">{paymentMessage}</p>}</div></div>}

      <Footer />
    </>
  );
}

export default UserProfile;

