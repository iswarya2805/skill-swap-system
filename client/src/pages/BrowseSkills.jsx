import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaMapMarkerAlt, FaSyncAlt } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import { skillCategories } from "../data/skillCategories";
import "./BrowseSkills.css";

const API_ORIGIN = "http://localhost:5000";
const normaliseSkill = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function BrowseSkills() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [skill, setSkill] = useState("All Skills");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All Categories";
  const selectedCategory = skillCategories.find((item) => item.name === category);

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/users/public");
      setUsers(data);
    } catch {
      setError("We couldn't load member profiles right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchInitialUsers = async () => {
      try {
        const { data } = await API.get("/users/public");
        setUsers(data);
      } catch {
        setError("We couldn't load member profiles right now. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitialUsers();
  }, []);

  const skills = useMemo(() => {
    const allSkills = users.flatMap((user) => user.skillsOffered || []);
    return [...new Set(allSkills)].sort((a, b) => a.localeCompare(b));
  }, [users]);

  const filteredUsers = users.filter((user) => {
    const term = search.trim().toLowerCase();
    const searchable = [
      user.name,
      user.location,
      user.bio,
      ...(user.skillsOffered || []),
      ...(user.skillsWanted || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = !term || searchable.includes(term);
    const matchesSkill =
      skill === "All Skills" || (user.skillsOffered || []).includes(skill);
    const matchesCategory = !selectedCategory || (user.skillsOffered || []).some((offeredSkill) =>
      selectedCategory.skills.some((categorySkill) => normaliseSkill(categorySkill) === normaliseSkill(offeredSkill))
    );

    return matchesSearch && matchesSkill && matchesCategory;
  });

  return (
    <div className="guest-browse-page">
      <Navbar />
      <main className="guest-browse-content container">
        <section className="guest-browse-heading">
          <span className="guest-eyebrow">COMMUNITY SKILL DIRECTORY</span>
          <h1>{selectedCategory ? selectedCategory.name : "Find people to learn and grow with"}</h1>
          <p>Explore what SkillSwap members can teach. Create a free account to request a skill swap.</p>
        </section>

        <section className="guest-filters" aria-label="Browse skill filters">
          <select value={category} onChange={(event) => setSearchParams(event.target.value === "All Categories" ? {} : { category: event.target.value })} aria-label="Filter by category">
            <option>All Categories</option>
            {skillCategories.map((item) => <option key={item.name}>{item.name}</option>)}
          </select>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search people, skills, or location"
            aria-label="Search members"
          />
          <select value={skill} onChange={(event) => setSkill(event.target.value)} aria-label="Filter by skill">
            <option>All Skills</option>
            {skills.map((item) => <option key={item}>{item}</option>)}
          </select>
        </section>

        {loading ? (
          <p className="guest-feedback">Loading community profiles…</p>
        ) : error ? (
          <div className="guest-feedback"><p>{error}</p><button onClick={loadUsers}>Try again</button></div>
        ) : filteredUsers.length === 0 ? (
          <p className="guest-feedback">No members match those filters.</p>
        ) : (
          <section className="guest-member-grid" aria-label="Member skill profiles">
            {filteredUsers.map((user) => (
              <article className="guest-member-card" key={user._id}>
                <header>
                  {user.profileImage ? (
                    <img src={`${API_ORIGIN}${user.profileImage}`} alt={`${user.name}'s profile`} />
                  ) : (
                    <span className="guest-avatar" aria-hidden="true">{user.name?.charAt(0).toUpperCase()}</span>
                  )}
                  <div>
                    <h2>{user.name}</h2>
                    <p><FaMapMarkerAlt /> {user.location || "Location not added"}</p>
                  </div>
                  <span className="guest-level">{user.experienceLevel || "Member"}</span>
                </header>

                <p className="guest-bio">{user.bio || "Ready to share skills and learn something new with the community."}</p>

                <div className="guest-tags-section">
                  <h3>Teaches</h3>
                  <div className="guest-tags">
                    {(user.skillsOffered || []).slice(0, 5).map((item) => <span key={item}>{item}</span>)}
                    {!user.skillsOffered?.length && <span>Skills coming soon</span>}
                  </div>
                </div>

                <div className="guest-tags-section wants">
                  <h3>Wants to learn</h3>
                  <div className="guest-tags">
                    {(user.skillsWanted || []).slice(0, 5).map((item) => <span key={item}>{item}</span>)}
                    {!user.skillsWanted?.length && <span>Open to ideas</span>}
                  </div>
                </div>

                <Link className="guest-request-btn" to="/register">
                  <FaSyncAlt /> Register to request a skill swap
                </Link>
              </article>
            ))}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default BrowseSkills;
