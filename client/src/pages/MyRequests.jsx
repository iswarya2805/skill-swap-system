import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import "./Request.css";
import { useNavigate } from "react-router-dom";

function MyRequests() {
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const sent = await API.get("/swaps/sent");
      const received = await API.get("/swaps/received");

      setSentRequests(sent.data);
      setReceivedRequests(received.data);
    } catch (error) {
      console.log(error);
    }
  };

  const acceptRequest = async (id) => {
    try {
      const res = await API.put(`/swaps/${id}/accept`);

      alert(res.data.message);

      navigate(`/active-swap/${res.data.swap._id}`);
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };
  const rejectRequest = async (id) => {
    try {
      const res = await API.put(`/swaps/${id}/reject`);
      alert(res.data.message);
      fetchRequests();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <>
      <div className="requests-page">
        <Navbar />


        <div className="container requests-container">

          <h2 className="requests-title text-center">
            My Requests
          </h2>

          <div className="row g-4">

            {/* Sent Requests */}

            <div className="col-lg-6 col-md-12">

              <h4 className="section-title">
                Sent Requests
              </h4>

              {sentRequests.length > 0 ? (
                sentRequests.map((request) => (
                  <div className="request-card mb-4" key={request._id}>

                    <h5 className="request-name">
                      {request.receiver?.name}
                    </h5>

                    <p className="request-skill">
                      <strong>{request.senderSkill}</strong>
                      <span className="arrow"> → </span>
                      <strong>{request.receiverSkill}</strong>
                    </p>

                    <p className="request-status">
                      Status :
                      <span
                        className={`status ${request.status.toLowerCase()}`}
                      >
                        {request.status}
                      </span>
                    </p>

                    {request.status === "Accepted" && request.swap && (
                      <button
                        className="accept-btn"
                        onClick={() => navigate(`/active-swap/${request.swap}`)}
                      >
                        Start Learning
                      </button>
                    )}

                  </div>
                ))
              ) : (
                <div className="request-card text-center">
                  <p>No Sent Requests Yet.</p>
                </div>
              )}

            </div>

            {/* Received Requests */}

            <div className="col-lg-6 col-md-12">

              <h4 className="section-title">
                Received Requests
              </h4>

              {receivedRequests.length > 0 ? (
                receivedRequests.map((request) => (
                  <div className="request-card mb-4" key={request._id}>

                    <h5 className="request-name">
                      {request.sender?.name}
                    </h5>

                    <p className="request-skill">
                      <strong>{request.senderSkill}</strong>
                      <span className="arrow"> → </span>
                      <strong>{request.receiverSkill}</strong>
                    </p>

                    {request.message && (
                      <p className="request-message">
                        {request.message}
                      </p>
                    )}

                    <p className="request-status">
                      Status :
                      <span
                        className={`status ${request.status.toLowerCase()}`}
                      >
                        {request.status}
                      </span>
                    </p>

                    {request.status === "Accepted" && request.swap && (
                      <button
                        className="accept-btn"
                        onClick={() => navigate(`/active-swap/${request.swap}`)}
                      >
                        Start Learning
                      </button>
                    )}

                    {request.status === "Pending" && (
                      <div className="d-flex flex-wrap mt-3">

                        <button
                          className="accept-btn"
                          onClick={() => acceptRequest(request._id)}
                        >
                          Accept
                        </button>

                        <button
                          className="reject-btn"
                          onClick={() => rejectRequest(request._id)}
                        >
                          Reject
                        </button>

                      </div>
                    )}

                  </div>
                ))
              ) : (
                <div className="request-card text-center">
                  <p>No Received Requests Yet.</p>
                </div>
              )}

            </div>

          </div>

        </div>

      </div>

      <Footer />

    </>
  );
}

export default MyRequests;