import { useEffect, useState } from "react";
import { FaCalendarAlt, FaVideo } from "react-icons/fa";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./LearningAcademy.css";
function LiveSessions() { const [sessions, setSessions] = useState([]); const [error, setError] = useState(""); useEffect(() => { API.get("/academy/live-sessions").then(({ data }) => setSessions(data)).catch((e) => setError(e.response?.data?.message || "Unable to load live sessions.")); }, []); return <><Navbar /><main className="academy-page"><div className="academy-container"><header className="academy-hero"><span>LIVE SESSIONS</span><h1>Meet your tutor</h1><p>Join the Google Meet sessions your course tutor has scheduled for you.</p></header>{error ? <p className="academy-message">{error}</p> : <section className="academy-learning-list">{sessions.length ? sessions.map((session) => <article key={session._id}><div><span><FaCalendarAlt /> {new Date(session.scheduledAt).toLocaleString()}</span><h2>{session.title}</h2><p>{session.courseTitle} · Tutor: {session.tutor?.name} · {session.duration} minutes</p>{session.notes && <p>{session.notes}</p>}</div><div className="academy-progress"><a href={session.meetingUrl} target="_blank" rel="noreferrer"><FaVideo /> Join Google Meet</a></div></article>) : <p className="academy-message">Your tutor has not scheduled a live session yet.</p>}</section>}</div></main><Footer /></>; }
export default LiveSessions;
