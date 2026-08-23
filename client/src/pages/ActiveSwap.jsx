import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./ActiveSwap.css";

function ActiveSwap() {
  const { swapId } = useParams();
  const navigate = useNavigate();

  const [swap, setSwap] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSwap();
  }, []);

  const fetchSwap = async () => {
    try {
      const response = await API.get(`/swaps/${swapId}`);
      setSwap(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="page-loader">Loading...</div>;
  }

  return (
    <>
      <Navbar />

      <main className="active-swap-page">
        <div className="swap-container">

          <div className="swap-header">
            <span className="active-badge">ACTIVE SWAP</span>

            <h1>Your Skill Swap</h1>

            <p>
              You are now connected. Start learning and teaching
              together.
            </p>
          </div>

          {swap && (
            <div className="partner-card">

              <div className="partner-avatar">
                {swap.receiver?.name?.charAt(0) ||
                  swap.requester?.name?.charAt(0)}
              </div>

              <div className="partner-info">
                <h2>
                  {swap.receiver?.name ||
                    swap.requester?.name}
                </h2>

                <p>
                  Skill exchange is active
                </p>
              </div>

            </div>
          )}

          <div className="swap-actions">

            <button
              onClick={() =>
                navigate(`/learning-plan/${swapId}`)
              }
            >
              📚 Learning Plan
            </button>

            <button
              onClick={() =>
                navigate(`/sessions/${swapId}`)
              }
            >
              📅 Sessions
            </button>

            <button
              onClick={() =>
                navigate(`/chat/${swapId}`)
              }
            >
              💬 Chat
            </button>

            <button
              onClick={() =>
                navigate(`/progress/${swapId}`)
              }
            >
              📊 Track Progress
            </button>

          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default ActiveSwap;