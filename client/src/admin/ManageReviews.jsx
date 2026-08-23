import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import "./admin.css";

function ManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All ratings");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = async () => {
    setLoading(true); setError("");
    try { const { data } = await API.get("/admin/manage/reviews"); setReviews(data); }
    catch { setError("Unable to load reviews. Please try again."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReviews(); }, []);
  const filteredReviews = useMemo(() => reviews.filter((review) => {
    const text = [review.reviewer?.name, review.reviewedUser?.name, review.feedback].filter(Boolean).join(" ").toLowerCase();
    return text.includes(search.toLowerCase()) && (ratingFilter === "All ratings" || review.rating === Number(ratingFilter));
  }), [reviews, search, ratingFilter]);

  return <div className="admin-page">
    <h1 className="dashboard-title">Manage Reviews <span>({reviews.length})</span></h1>
    <div className="admin-toolbar"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reviewer, member, or feedback" /><select value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)}><option>All ratings</option>{[5, 4, 3, 2, 1].map((rating) => <option value={rating} key={rating}>{rating} stars</option>)}</select></div>
    <div className="table-box">
      <table className="table admin-table"><thead><tr><th>Reviewer</th><th>Review For</th><th>Rating</th><th>Comment</th></tr></thead><tbody>{!loading && filteredReviews.map((review) => <tr key={review._id}><td>{review.reviewer?.name || "Unknown"}</td><td>{review.reviewedUser?.name || "Unknown"}</td><td><span className="rating-pill">★ {review.rating}/5</span></td><td>{review.feedback || "No written feedback"}</td></tr>)}</tbody></table>
      {loading && <p className="empty-state">Loading reviews…</p>}
      {error && <p className="empty-state">{error} <button className="delete-btn" onClick={fetchReviews}>Retry</button></p>}
      {!loading && !error && !filteredReviews.length && <p className="empty-state">No reviews match these filters.</p>}
    </div>
  </div>;
}

export default ManageReviews;
