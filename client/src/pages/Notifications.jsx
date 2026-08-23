import { useEffect, useState } from "react";
import { FaBell, FaCalendarAlt, FaVideo } from "react-icons/fa";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./LearningAcademy.css";

function Notifications() {
  const [notifications, setNotifications] = useState([]); const [selected, setSelected] = useState(null); const [error, setError] = useState("");
  useEffect(() => { API.get("/notifications").then(({ data }) => setNotifications(data)).catch((e) => setError(e.response?.data?.message || "Unable to load notifications.")); }, []);
  const open = async (notification) => { setSelected(notification); if (!notification.isRead) { try { const { data } = await API.put(`/notifications/${notification._id}/read`); setNotifications((items) => items.map((item) => item._id === data._id ? data : item)); } catch { /* notification remains usable */ } } };
  return <><Navbar /><main className="academy-page"><div className="academy-container"><header className="academy-hero"><span>NOTIFICATIONS</span><h1>Learning updates</h1><p>Google Meet sessions and other tutor-learning updates appear here.</p></header>{error ? <p className="academy-message">{error}</p> : <section className="academy-learning-list">{notifications.length ? notifications.map((notification) => <button className={`academy-notification ${notification.isRead ? "" : "unread"}`} onClick={() => open(notification)} key={notification._id}><FaBell /><div><span>{notification.title}</span><h2>{notification.message}</h2><p>{new Date(notification.createdAt).toLocaleString()}</p></div></button>) : <p className="academy-message">You have no learning notifications yet.</p>}</section>}{selected && <div className="academy-payment-backdrop" onMouseDown={() => setSelected(null)}><section className="academy-payment-modal academy-meet-detail" onMouseDown={(event) => event.stopPropagation()}><button onClick={() => setSelected(null)}>×</button><span>LIVE SESSION DETAILS</span><h2>{selected.details?.courseTitle}</h2><p><b>Tutor:</b> {selected.details?.tutorName}</p><p><FaCalendarAlt /> {selected.details?.scheduledAt && new Date(selected.details.scheduledAt).toLocaleString()} · {selected.details?.duration} minutes</p>{selected.details?.notes && <p>{selected.details.notes}</p>}{selected.details?.meetingUrl && <a className="academy-payment-action" href={selected.details.meetingUrl} target="_blank" rel="noreferrer"><FaVideo /> Join Google Meet</a>}</section></div>}</div></main><Footer /></>;
}
export default Notifications;
