import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaCrown, FaMapMarkerAlt, FaSearch, FaSlidersH } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import "./browseUsers.css";

function BrowseUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [experience, setExperience] = useState("All levels");
  const [availability, setAvailability] = useState("Any availability");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/users");
      setUsers(data);
    } catch (requestError) {
      setError(requestError.response?.status === 401 ? "Your session has expired. Please log in again." : "Unable to load members. Confirm that the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const filteredUsers = useMemo(() => users.filter((user) => {
    const searchable = [user.name, user.location, ...(user.skillsOffered || []), ...(user.skillsWanted || [])].filter(Boolean).join(" ").toLowerCase();
    return searchable.includes(search.toLowerCase())
      && (experience === "All levels" || user.experienceLevel === experience)
      && (availability === "Any availability" || user.availability === availability);
  }), [users, search, experience, availability]);

  return (
    <>
      <div className="browse-page">
        <Navbar />
        <main className="container browse-container">
          <div className="browse-heading"><span>COMMUNITY DIRECTORY</span><h1>Find your next skill partner</h1><p>Search by skill, location, experience, or availability to find a mutual learning match.</p></div>
          <div className="browse-filters" aria-label="Member filters">
            <label className="browse-search"><FaSearch /><input type="search" placeholder="Search a skill, name, or location" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
            <label className="browse-select"><FaSlidersH /><select value={experience} onChange={(event) => setExperience(event.target.value)}><option>All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
            <label className="browse-select"><select value={availability} onChange={(event) => setAvailability(event.target.value)}><option>Any availability</option><option>Flexible</option><option>Weekdays</option><option>Weekends</option><option>Evenings</option></select></label>
          </div>
          <p className="browse-result-count">{loading ? "Finding members…" : `${filteredUsers.length} member${filteredUsers.length === 1 ? "" : "s"} found`}</p>
          <div className="row g-4">
            {loading ? <div className="col-12"><div className="user-card browse-feedback"><h4>Loading community members…</h4></div></div>
              : error ? <div className="col-12"><div className="user-card browse-feedback"><h4>{error}</h4><button className="profile-btn" onClick={fetchUsers}>Try again</button></div></div>
                : filteredUsers.length ? filteredUsers.map((user) => <div className="col-lg-4 col-md-6" key={user._id}><article className="user-card">
                  <div className="user-avatar-wrap"><div className="user-avatar">{user.profileImage ? <img src={`http://localhost:5000${user.profileImage}`} alt="" /> : user.name?.charAt(0).toUpperCase()}</div>{user.isPaidMentor && <span className="paid-user-badge"><FaCrown /> PAID</span>}</div>
                  <h2 className="user-name">{user.name} {user.isPremium && <span className="premium-user-badge"><FaCrown /> Premium</span>}</h2>
                  <p className="user-location"><FaMapMarkerAlt /> {user.location || "Location not added"}</p>
                  <div className="user-meta"><span>{user.experienceLevel || "Beginner"}</span><span>{user.availability || "Flexible"}</span></div>
                  <div className="user-skills"><small>{user.isPaidMentor ? `PAID SKILL · ₹${user.paidSkill?.price?.toLocaleString("en-IN")}` : "CAN TEACH"}</small><div>{(user.skillsOffered || []).slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div></div>
                  <Link className="profile-btn" to={`/user/${user._id}`}>View profile</Link>
                </article></div>) : <div className="col-12"><div className="user-card browse-feedback"><h4>No members match these filters.</h4><button className="profile-btn" onClick={() => { setSearch(""); setExperience("All levels"); setAvailability("Any availability"); }}>Clear filters</button></div></div>}
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
}

export default BrowseUsers;
