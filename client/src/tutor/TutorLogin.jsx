import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import tutorApi from "../services/tutorApi";
import "./tutor.css";

function TutorLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const login = async (event) => {
    event.preventDefault(); setError("");
    try { const { data } = await tutorApi.post("/tutors/login", form); sessionStorage.setItem("tutorToken", data.token); sessionStorage.setItem("tutor", JSON.stringify(data.tutor)); navigate("/tutor/panel"); }
    catch (requestError) { setError(requestError.response?.data?.message || "Unable to sign in as tutor."); }
  };
  return <main className="tutor-login-page"><form className="tutor-login-card" onSubmit={login}><span>TUTOR PORTAL</span><h1>Welcome back</h1><p>Manage your learning sessions and learners.</p>{location.state?.message && <p className="tutor-message">{location.state.message}</p>}<input type="text" placeholder="Tutor username or email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /><input type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />{error && <p className="tutor-error">{error}</p>}<button>Sign in to Tutor Panel</button><p className="tutor-register-link">New tutor? <Link to="/register">Create your tutor account</Link></p></form></main>;
}

export default TutorLogin;
