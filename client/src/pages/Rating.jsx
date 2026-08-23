import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaCheckCircle, FaStar } from "react-icons/fa";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Rating.css";

function Rating() {
  const { swapId } = useParams();
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [alreadyRated, setAlreadyRated] = useState(false);

  useEffect(() => {
    const loadRatingDetails = async () => {
      try {
        const { data } = await API.get(`/swaps/${swapId}/rating-details`);
        if (data.status !== "completed") {
          setError("This skill swap must be completed before it can be reviewed.");
          return;
        }
        setPartner(data.partner);
        setAlreadyRated(data.alreadyRated);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Unable to load rating details.");
      } finally {
        setLoading(false);
      }
    };

    loadRatingDetails();
  }, [swapId]);

  const submitRating = async (event) => {
    event.preventDefault();
    try {
      await API.post(`/swaps/${swapId}/rating`, { rating, feedback });
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to submit your review.");
    }
  };

  return (
    <>
      <Navbar />
      <main className="rating-page">
        {loading ? <p className="rating-feedback">Preparing your review…</p> : error ? (
          <div className="rating-feedback"><p>{error}</p><button onClick={() => navigate("/dashboard")}>Back to dashboard</button></div>
        ) : alreadyRated ? (
          <div className="rating-card rating-complete"><FaCheckCircle /><h1>Review already submitted</h1><p>Thanks for sharing feedback about {partner?.name}.</p><button onClick={() => navigate("/dashboard")}>Back to dashboard</button></div>
        ) : (
          <form className="rating-card" onSubmit={submitRating}>
            <div className="rating-icon"><FaCheckCircle /></div>
            <span className="rating-eyebrow">SWAP COMPLETE</span>
            <h1>How was your learning experience?</h1>
            <p>Rate your skill swap with <strong>{partner?.name}</strong>. Your feedback helps build a trusted community.</p>
            <div className="rating-partner">
              {partner?.profileImage ? <img src={`http://localhost:5000${partner.profileImage}`} alt="" /> : <span>{partner?.name?.charAt(0).toUpperCase()}</span>}
              <b>{partner?.name}</b>
            </div>
            <div className="stars" aria-label="Choose a rating">
              {[1, 2, 3, 4, 5].map((star) => <button type="button" key={star} className={star <= rating ? "selected" : ""} onClick={() => setRating(star)} aria-label={`${star} star rating`}><FaStar /></button>)}
            </div>
            <p className="rating-choice">{rating ? `${rating} out of 5 stars` : "Select a star rating"}</p>
            <label className="rating-label">Your review <span>Optional</span>
              <textarea placeholder="What did you enjoy about learning together?" value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength="500" />
            </label>
            <button className="submit-rating" type="submit" disabled={rating === 0}>Submit review</button>
          </form>
        )}
      </main>
      <Footer />
    </>
  );
}

export default Rating;
