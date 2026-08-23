import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import { Link } from "react-router-dom";
import "./dashboard.css";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await API.get("/dashboard");

      console.log("Dashboard Response:", res.data);

      setDashboard(res.data);
    } catch (err) {
      console.log("Dashboard Error:", err);
      console.log("Response:", err.response);

      setError(
        err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to load dashboard. Make sure backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // Loading / Error
  if (loading || error) {
    return (
      <>
        <Navbar />

        <div className="dashboard-page">
          <div className="dashboard-container d-flex justify-content-center align-items-center">
            <div className="dashboard-card text-center">
              <h3>
                {loading
                  ? "Loading dashboard..."
                  : "Dashboard unavailable"}
              </h3>

              {error && (
                <p className="dashboard-error">
                  {error}
                </p>
              )}

              {error && (
                <button
                  className="dashboard-retry"
                  onClick={fetchDashboard}
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        </div>

        <Footer />
      </>
    );
  }

  return (
    <>
      <div className="dashboard-page">

        <Navbar />

        <div className="container dashboard-container">

          {/* Header */}
          <div className="dashboard-header">

            <h2 className="dashboard-title">
              Welcome back, {dashboard.profile.name} 👋
            </h2>

            <p className="dashboard-subtitle">
              Manage your skill exchanges and connections.
            </p>

          </div>

          <section className="learning-choice-section">
            <div className="learning-choice-header"><span>CHOOSE HOW YOU LEARN</span><h3>Skill Swap or Learning Academy</h3><p>Keep exchanging skills with members, or follow a dedicated course from an approved tutor.</p></div>
            <div className="learning-choice-grid">
              <article><span>🤝 SKILL SWAP — USER ↔ USER</span><h4>Learn through skill exchange</h4><p>Continue your existing requests, matches, and swaps with other members.</p><Link to="/browse-users">Explore Skill Swap</Link></article>
              <article className="academy-choice"><span>🎓 LEARNING ACADEMY — TUTOR → LEARNER</span><h4>Learn from approved tutors</h4><p>Enroll in structured courses with roadmaps, lessons, notes, tasks, and progress tracking.</p><Link to="/academy">Browse Learning Academy</Link></article>
            </div>
          </section>


          {/* Statistics Cards */}
          <div className="row g-4">

            {/* Sent Requests */}
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card">

                <h5>Sent Requests</h5>

                <h2>
                  {dashboard.statistics.sentRequests}
                </h2>

                <span>
                  Skill requests sent
                </span>

              </div>
            </div>


            {/* Received Requests */}
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card">

                <h5>Received Requests</h5>

                <h2>
                  {dashboard.statistics.receivedRequests}
                </h2>

                <span>
                  Requests waiting
                </span>

              </div>
            </div>


            {/* Accepted */}
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card">

                <h5>Accepted</h5>

                <h2>
                  {dashboard.statistics.acceptedRequests}
                </h2>

                <span>
                  Successful swaps
                </span>

              </div>
            </div>


            {/* Rejected */}
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card">

                <h5>Rejected</h5>

                <h2>
                  {dashboard.statistics.rejectedRequests}
                </h2>

                <span>
                  Requests rejected
                </span>

              </div>
            </div>


            {/* Pending */}
            <div className="col-lg-4 col-md-6">
              <div className="dashboard-card">

                <h5>Pending</h5>

                <h2>
                  {dashboard.statistics.pendingRequests}
                </h2>

                <span>
                  Requests awaiting response
                </span>

              </div>
            </div>

          </div>

        </div>

      </div>

      <Footer />
    </>
  );
}

export default Dashboard;
