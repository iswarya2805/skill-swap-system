import { NavLink } from "react-router-dom";
import { FaBookOpen, FaChartPie, FaExchangeAlt, FaStar, FaUsers, FaChalkboardTeacher } from "react-icons/fa";
import "./admin.css";

function AdminSidebar() {
  const links = [["/admin/dashboard", "Dashboard", FaChartPie], ["/admin/users", "Users", FaUsers], ["/admin/swaps", "Swap Requests", FaExchangeAlt], ["/admin/tutorials", "Tutorials", FaBookOpen], ["/admin/reviews", "Reviews", FaStar], ["/admin/tutors", "Tutors", FaChalkboardTeacher]];
  return <aside className="sidebar"><div className="sidebar-logo">Skill<span>Swap</span><small>ADMIN CONSOLE</small></div><nav>{links.map(([to, label, Icon]) => <NavLink key={to} to={to}><Icon /> {label}</NavLink>)}</nav></aside>;
}

export default AdminSidebar;
