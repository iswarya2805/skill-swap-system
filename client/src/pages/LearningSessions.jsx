import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowRight, FaCheckCircle, FaLock, FaPlayCircle } from "react-icons/fa";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./LearningSessions.css";

const steps = [
  ["tutorial", "Tutorial"], ["practice", "Practice"], ["task", "Task"], ["submit", "Submit Work"], ["feedback", "Peer Feedback"]
];

function LearningSessions() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [paths, setPaths] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [current, setCurrent] = useState(null);
  const [message, setMessage] = useState("");
  const [submission, setSubmission] = useState({ workLink: "", notes: "" });
  const [feedback, setFeedback] = useState({ feedback: "", rating: 5 });

  const loadOverview = async () => {
    try { const [pathsResponse, sessionsResponse] = await Promise.all([API.get("/learning-sessions/paths"), API.get("/learning-sessions/mine")]); setPaths(pathsResponse.data); setSessions(sessionsResponse.data); }
    catch { setMessage("Unable to load learning sessions."); }
  };
  const loadCurrent = async () => { try { const { data } = await API.get(`/learning-sessions/${sessionId}`); setCurrent(data); } catch (error) { setMessage(error.response?.data?.message || "Learning session not found."); } };
  useEffect(() => { loadOverview(); }, []);
  useEffect(() => { if (sessionId) loadCurrent(); else setCurrent(null); }, [sessionId]);

  const startPath = async (skill) => {
    try { const { data } = await API.post("/learning-sessions/start", { skill }); navigate(`/learning-sessions/${data.session._id}`); }
    catch (error) { setMessage(error.response?.data?.message || "Unable to start learning."); }
  };
  const updateStep = async (step, payload = {}) => {
    try { const { data } = await API.put(`/learning-sessions/${sessionId}/step`, { step, ...payload }); setCurrent({ ...current, session: data.session }); setMessage(data.message); loadOverview(); }
    catch (error) { setMessage(error.response?.data?.message || "Unable to update progress."); }
  };

  if (!sessionId) return <><Navbar /><main className="learning-sessions-page"><section className="learning-session-hero"><span>LEARNING SESSIONS</span><h1>Learn a skill, prove it, and grow.</h1><p>Choose a guided learning path and complete every milestone at your own pace.</p></section>{message && <p className="learning-session-message">{message}</p>}<section className="learning-paths"><h2>Choose your learning path</h2><div className="learning-path-grid">{paths.map((path) => <article className="learning-path-card" key={path.skill}><span>{path.level}</span><h3>{path.skill}</h3><p>{path.description}</p><small>Final task: {path.task}</small><button onClick={() => startPath(path.skill)}>Start learning <FaArrowRight /></button></article>)}</div></section>{sessions.length > 0 && <section className="my-learning-sessions"><h2>Continue learning</h2>{sessions.map((session) => <Link to={`/learning-sessions/${session._id}`} key={session._id}><div><b>{session.skill}</b><span>{session.level} · {session.status}</span></div><strong>{session.progress}% <FaArrowRight /></strong></Link>)}</section>}</main><Footer /></>;

  const session = current?.session;
  if (!session) return <><Navbar /><main className="learning-sessions-page"><p className="learning-session-message">Loading learning session…</p></main><Footer /></>;
  const complete = (key) => key === "tutorial" ? session.tutorialComplete : key === "practice" ? session.practiceComplete : key === "task" ? session.taskComplete : key === "submit" ? Boolean(session.submission?.submittedAt) : Boolean(session.peerFeedback?.receivedAt);
  return <><Navbar /><main className="learning-sessions-page"><Link className="back-learning" to="/learning-sessions">← All learning paths</Link><section className="session-workspace"><div className="workspace-header"><div><span>{session.level} PATH</span><h1>{session.skill}</h1><p>{current.path?.description}</p></div><div className="session-progress"><b>{session.progress}%</b><span>complete</span></div></div><div className="session-progress-track"><span style={{ width: `${session.progress}%` }} /></div><div className="session-step-list">{steps.map(([key, label], index) => <article className={`session-step ${complete(key) ? "done" : ""}`} key={key}><div className="step-number">{complete(key) ? <FaCheckCircle /> : index + 1}</div><div className="step-body"><h2>{label}</h2>{key === "tutorial" && <><p>{session.tutorial ? `Study: ${session.tutorial.title}` : "Use the learning resources for this skill, then confirm you are ready."}</p>{session.tutorial?.videoUrl && <a href={session.tutorial.videoUrl} target="_blank" rel="noreferrer"><FaPlayCircle /> Open tutorial</a>}</>}{key === "practice" && <p>Practice the concepts from the tutorial on a small example of your own.</p>}{key === "task" && <p>{current.path?.task}</p>}{key === "submit" && !complete(key) && <div className="session-form-fields"><input placeholder="Work link (GitHub, Drive, Figma, etc.)" value={submission.workLink} onChange={(event) => setSubmission({ ...submission, workLink: event.target.value })} /><textarea placeholder="Or explain the work you completed" value={submission.notes} onChange={(event) => setSubmission({ ...submission, notes: event.target.value })} /></div>}{key === "submit" && complete(key) && <p>Work submitted. {session.submission.workLink && <a href={session.submission.workLink} target="_blank" rel="noreferrer">View submission</a>}</p>}{key === "feedback" && !complete(key) && <div className="session-form-fields"><textarea placeholder="Add peer feedback after reviewing the work" value={feedback.feedback} onChange={(event) => setFeedback({ ...feedback, feedback: event.target.value })} /><select value={feedback.rating} onChange={(event) => setFeedback({ ...feedback, rating: Number(event.target.value) })}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} star rating</option>)}</select></div>}{key === "feedback" && complete(key) && <p>{session.peerFeedback.rating}/5 · {session.peerFeedback.comment}</p>}</div>{!complete(key) && (key === "submit" ? <button onClick={() => updateStep("submit", submission)}>Submit work</button> : key === "feedback" ? <button onClick={() => updateStep("feedback", feedback)}>Save peer feedback</button> : <button onClick={() => updateStep(key, { value: true })}>Mark complete</button>)}{complete(key) && <span className="step-complete"><FaCheckCircle /> Complete</span>}</article>)}</div>{message && <p className="learning-session-message">{message}</p>}{session.status === "completed" && <div className="skill-complete-card"><FaCheckCircle /><div><h2>Skill completed!</h2><p>{session.skill} · {session.level} is now displayed on your profile.</p></div><Link to="/profile">View profile</Link></div>}</section></main><Footer /></>;
}

export default LearningSessions;
