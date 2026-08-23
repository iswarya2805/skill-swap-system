import { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Sessions.css";

function Sessions() {
  const { swapId } = useParams();
  const { user } = useContext(AuthContext);

  const [sessions, setSessions] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    duration: 60,
    teacher: "",
    learner: "",
    meetingLink: ""
  });

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await API.get(
        `/sessions/${swapId}`
      );

      setSessions(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const scheduleSession = async (e) => {
    e.preventDefault();

    try {
      await API.post("/sessions", {
        swapId,
        ...form
      });

      setForm({
        title: "",
        description: "",
        date: "",
        duration: 60,
        meetingLink: ""
      });

      fetchSessions();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to schedule session"
      );
    }
  };

  const completeSession = async (id) => {
    try {
      await API.put(`/sessions/${id}/complete`);

      fetchSessions();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <Navbar />

      <main className="sessions-page">

        <div className="sessions-container">

          <div className="sessions-heading">
            <h1>Learning Sessions</h1>

            <p>
              Schedule your learning and teaching sessions.
            </p>
          </div>

          <form
            className="session-form"
            onSubmit={scheduleSession}
          >
            <h2>Schedule New Session</h2>

            <input
              name="title"
              placeholder="Session title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <textarea
              name="description"
              placeholder="Session description"
              value={form.description}
              onChange={handleChange}
            />

            <input
              type="datetime-local"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="duration"
              placeholder="Duration in minutes"
              value={form.duration}
              onChange={handleChange}
            />


            <input
              name="meetingLink"
              placeholder="Meeting link"
              value={form.meetingLink}
              onChange={handleChange}
            />

            <button type="submit">
              Schedule Session
            </button>
          </form>

          <div className="sessions-list">

            <h2>Upcoming Sessions</h2>

            {sessions.length === 0 ? (
              <p className="empty-text">
                No sessions scheduled yet.
              </p>
            ) : (
              sessions.map((session) => (
                <div
                  className="session-card"
                  key={session._id}
                >
                  <div>
                    <h3>{session.title}</h3>

                    <p>{session.description}</p>

                    <span>
                      📅{" "}
                      {new Date(
                        session.date
                      ).toLocaleString()}
                    </span>

                    <span>
                      ⏱ {session.duration} minutes
                    </span>
                  </div>

                  <div className="session-status">

                    <strong>
                      {session.status}
                    </strong>

                    {session.status !== "completed" && String(session.learner?._id || session.learner) === String(user?._id || user?.id) && (
                      <button
                        onClick={() =>
                          completeSession(session._id)
                        }
                      >
                        Mark Complete
                      </button>
                    )}

                  </div>
                </div>
              ))
            )}

          </div>

        </div>

      </main>

      <Footer />
    </>
  );
}

export default Sessions;
