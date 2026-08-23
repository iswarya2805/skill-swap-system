import "./Navbar.css";
import { Link, NavLink } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { FaBars, FaTimes, FaChevronDown, FaUser, FaSignOutAlt, FaTachometerAlt, FaUsers, FaExchangeAlt, FaUserFriends, FaBookOpen, FaCrown, FaGraduationCap } from "react-icons/fa";

const memberLinks = [
  ["/dashboard", "Dashboard", FaTachometerAlt],
  ["/browse-users", "Browse Users", FaUsers],
  ["/requests", "My Requests", FaExchangeAlt],
  ["/matches", "Matched Profiles", FaUserFriends],
  ["/tutorials", "Tutorials", FaBookOpen],
  ["/premium", "Premium", FaCrown],
  ["/learning-sessions", "Learning Sessions", FaGraduationCap],
  ["/academy", "Learning Academy", FaGraduationCap],
  ["/academy/my-learning", "My Learning", FaBookOpen],
  ["/academy/live-sessions", "Live Sessions", FaGraduationCap],
  ["/academy/notifications", "Notifications", FaBookOpen],
];

function Navbar() {
  const { user, logout } = useContext(AuthContext);

  const [menuOpen, setMenuOpen] = useState(false);
  const [scroll, setScroll] = useState(false);
  const [guestMenuOpen, setGuestMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScroll(window.scrollY > 40);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (user) {
    return (
      <>
        <button type="button" className="user-sidebar-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}>
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
        <aside className={menuOpen ? "user-sidebar is-open" : "user-sidebar"}>
          <Link to="/dashboard" className="user-sidebar-logo" onClick={() => setMenuOpen(false)}>Skill<span>Swap</span><small>MEMBER AREA</small></Link>
          <nav className="user-sidebar-links" aria-label="Member navigation">
            {memberLinks.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} end={to === "/academy"} onClick={() => setMenuOpen(false)}><Icon /><span>{label}</span></NavLink>
            ))}
          </nav>
        </aside>
        <div className="user-account">
          <div className="profile-menu">
            <button type="button" className="profile-menu-trigger" onClick={() => setProfileMenuOpen(!profileMenuOpen)} aria-expanded={profileMenuOpen} aria-haspopup="menu">
              <span className="profile-menu-avatar">{user.name?.charAt(0).toUpperCase() || "U"}</span>
              <span className="profile-menu-name">{user.name || "Profile"}</span>
              <FaChevronDown className={profileMenuOpen ? "profile-menu-arrow open" : "profile-menu-arrow"} />
            </button>
            {profileMenuOpen && <div className="profile-menu-dropdown" role="menu">
              <NavLink to="/profile" role="menuitem" onClick={() => setProfileMenuOpen(false)}><FaUser /> Profile</NavLink>
              <button type="button" role="menuitem" onClick={logout}><FaSignOutAlt /> Logout</button>
            </div>}
          </div>
        </div>
      </>
    );
  }

  return (
    <nav className={scroll ? "navbar glass" : "navbar"}>

      <Link to="/" className="logo">
        Skill<span>Swap</span>
      </Link>
      <div className={menuOpen ? "nav-links active" : "nav-links"}>

        {!user ? (
          <>
            <NavLink to="/">Home</NavLink>

            <NavLink to="/browse-skills">
              Browse Skills
            </NavLink>

            <NavLink to="/how-it-works">
              How It Works
            </NavLink>

            <NavLink to="/benefits">
              Benefits
            </NavLink>

            <NavLink to="/about">
            About Us
            </NavLink>

            <Link className="login-btn" to="/login">
              Login
            </Link>
          
            <Link className="register-btn" to="/register">
              Get Started
            </Link>
          </>
        ) : (
          <>
            <NavLink to="/dashboard">
              Dashboard
            </NavLink>

            <NavLink to="/browse-users">
              Browse Users
            </NavLink>

            <NavLink to="/requests">
              My Requests
            </NavLink>

            
            <NavLink to="/matches">
              Matched Profiles
            </NavLink>

            <NavLink to="/tutorials">
              Tutorials
            </NavLink>

            <div className="profile-menu">
              <button
                type="button"
                className="profile-menu-trigger"
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
              >
                <span className="profile-menu-avatar">{user.name?.charAt(0).toUpperCase() || "U"}</span>
                <span className="profile-menu-name">{user.name || "Profile"}</span>
                <FaChevronDown className={profileMenuOpen ? "profile-menu-arrow open" : "profile-menu-arrow"} />
              </button>
              {profileMenuOpen && (
                <div className="profile-menu-dropdown" role="menu">
                  <NavLink to="/profile" role="menuitem" onClick={() => setProfileMenuOpen(false)}><FaUser /> Profile</NavLink>
                  <button type="button" role="menuitem" onClick={logout}><FaSignOutAlt /> Logout</button>
                </div>
              )}
            </div>
          </>
        )}

      </div>

      {!user && (
  <div className="guest-more">
    <button
      className="guest-more-btn"
      onClick={() => setGuestMenuOpen(!guestMenuOpen)}
      aria-label="Open more links"
    >
      {guestMenuOpen ? <FaTimes /> : <FaBars />}
    </button>

    {guestMenuOpen && (
      <div className="guest-more-dropdown">
        <NavLink to="/faqs" onClick={() => setGuestMenuOpen(false)}>
          FAQs
        </NavLink>

        <NavLink to="/contact" onClick={() => setGuestMenuOpen(false)}>
          Contact
        </NavLink>

        <NavLink to="/admin/login" onClick={() => setGuestMenuOpen(false)}>
          Admin Panel
        </NavLink>

        <NavLink to="/tutor/login" onClick={() => setGuestMenuOpen(false)}>
          Tutor Panel
        </NavLink>
      </div>
    )}
  </div>
)}

      <div
        className="menu-icon"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </div>

    </nav>
  );
}

export default Navbar;
