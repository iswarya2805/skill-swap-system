import { NavLink, useNavigate } from "react-router-dom";
import { FaBookOpen, FaChalkboardTeacher, FaFileUpload, FaSignOutAlt, FaUsers, FaVideo } from "react-icons/fa";
import "./tutor.css";

function TutorShell({ children }) {
  const navigate = useNavigate();
  const logout = () => { sessionStorage.removeItem("tutorToken"); sessionStorage.removeItem("tutor"); navigate("/", { replace: true }); };
  return <div className="tutor-shell"><aside className="tutor-sidebar"><div className="tutor-sidebar-brand"><FaChalkboardTeacher /> SkillSwap <span>TUTOR</span></div><nav><NavLink to="/tutor/dashboard"><FaBookOpen /> Dashboard</NavLink><NavLink to="/tutor/panel"><FaFileUpload /> Create / Upload Course</NavLink><NavLink to="/tutor/learners"><FaUsers /> Enrolled Learners</NavLink><NavLink to="/tutor/live-sessions"><FaVideo /> Live Sessions</NavLink></nav><button onClick={logout}><FaSignOutAlt /> Sign out</button></aside><div className="tutor-shell-content">{children}</div></div>;
}
export default TutorShell;
