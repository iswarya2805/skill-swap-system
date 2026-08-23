import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Progress.css";

function Progress() {
  const { swapId } = useParams();
  const navigate = useNavigate();

  const [progress, setProgress] = useState(null);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const response = await API.get(
        `/progress/${swapId}`
      );

      setProgress(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const completeSwap = async () => {
    try {
      await API.put(
        `/swaps/${swapId}/complete`
      );

      navigate(`/rating/${swapId}`);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to complete swap"
      );
    }
  };

  return (
    <>
      <Navbar />

      <main className="progress-page">

        <div className="progress-container">

          <div className="progress-heading">
            <span>YOUR JOURNEY</span>
            <h1>Learning Progress</h1>
            <p>
              Track how far you have come.
            </p>
          </div>

          {progress && (
            <>
              <div className="progress-main-card">

                <div className="progress-number">
                  {progress.percentage}%
                </div>

                <h2>
                  Overall Progress
                </h2>

                <div className="progress-bar">
                  <div
                    style={{
                      width: `${progress.percentage}%`
                    }}
                  />
                </div>

              </div>

              <div className="progress-stats">

                <div>
                  <strong>
                    {progress.completedSessions}
                  </strong>
                  <span>
                    Completed Sessions
                  </span>
                </div>

                <div>
                  <strong>
                    {progress.totalSessions}
                  </strong>
                  <span>
                    Total Sessions
                  </span>
                </div>

              </div>

              {progress.percentage >= 100 && (
                <button
                  className="complete-swap"
                  onClick={completeSwap}
                >
                  Complete Skill Swap
                </button>
              )}

            </>
          )}

        </div>

      </main>

      <Footer />
    </>
  );
}

export default Progress;