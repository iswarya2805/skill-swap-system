import "./Home.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import {
  FaUsers,
  FaExchangeAlt,
  FaLaptopCode,
  FaArrowRight,
  FaMapMarkerAlt,
  FaSyncAlt,
  FaTimes,
  FaCode,
  FaPalette,
  FaVideo,
  FaChartLine,
  FaGlobe,
  FaMusic,
  FaBriefcase,
  FaBrain,
  FaQuestionCircle,
  FaChevronDown,
  FaGraduationCap,
} from "react-icons/fa";
import { skillCategories } from "../data/skillCategories";

const categoryIcons = [FaCode, FaPalette, FaVideo, FaChartLine, FaGlobe, FaMusic, FaBriefcase, FaBrain];
const homeFaqs = [
  ["How does Skill Swap work?", "Create your profile, add the skills you can teach and want to learn, then connect with members whose skills match yours."],
  ["Is Skill Swap completely free?", "Yes. Skill Swap is free to use. Members exchange knowledge and time instead of paying course fees."],
  ["How are meetings conducted?", "You and your swap partner can agree on a convenient time, then use the platform's chat and session tools to plan your learning."],
];
const guestLearningPaths = [
  ["React", "Components, hooks, and responsive user interfaces"],
  ["Node.js", "APIs, Express, and backend fundamentals"],
  ["UI/UX Design", "Visual hierarchy and user-friendly interfaces"],
  ["Data Analysis", "Insights, reports, and practical data skills"],
];
const isStrongPassword = (password) => (
  password.length >= 10 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password)
);

function Home() {
  const [featuredUsers, setFeaturedUsers] = useState([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState("login");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [openFaq, setOpenFaq] = useState(null);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const loadFeaturedUsers = async () => {
      try {
        const { data } = await API.get("/users/public");
        setFeaturedUsers(data.slice(0, 3));
      } catch {
        // The rest of the guest home page should remain available if the API is offline.
      }
    };

    loadFeaturedUsers();
  }, []);

  const openAuthModal = () => {
    setAuthError("");
    setAuthModalOpen(true);
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    if (authTab === "register" && !isStrongPassword(authForm.password)) {
      setAuthError("Password must be at least 10 characters and include uppercase, lowercase, number, and special character.");
      setAuthLoading(false);
      return;
    }

    if (authTab === "register" && authForm.password !== authForm.confirmPassword) {
      setAuthError("Passwords do not match.");
      setAuthLoading(false);
      return;
    }

    try {
      const endpoint = authTab === "login" ? "/auth/login" : "/auth/register";
      const payload = authTab === "login"
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      const { data } = await API.post(endpoint, payload);

      login(data.user, data.token);
      navigate(authTab === "login" ? "/dashboard" : "/complete-profile");
    } catch (error) {
      setAuthError(error.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <>
      <section className="hero">
        <Navbar />

        {/* Hero Section */}

        <video autoPlay muted loop playsInline>
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        <div className="hero-overlay"></div>

        <div className="hero-content">



          <h1>
            Exchange. Learn. Evolve.
            <br />
            Connect. Teach. Grow.
          </h1>

          <p>
            Connect with talented people around the world, exchange your
            knowledge, learn new skills through tutorials, and grow together in
            one collaborative platform.
          </p>

          <div className="hero-buttons">

            <button type="button" className="btn btn-primary-custom hero-btn" onClick={openAuthModal}>
              Start Swapping Free
            </button>

           

          </div>


        </div>


      </section>

      {authModalOpen && (
        <div className="home-auth-backdrop" role="presentation" onMouseDown={() => setAuthModalOpen(false)}>
          <div className="home-auth-modal" role="dialog" aria-modal="true" aria-labelledby="home-auth-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="home-auth-close" type="button" onClick={() => setAuthModalOpen(false)} aria-label="Close sign in dialog"><FaTimes /></button>
            <div className="home-auth-logo" aria-hidden="true">✧</div>
            <h2 id="home-auth-title">{authTab === "login" ? "Sign In to Skill Swap" : "Create your SkillSwap account"}</h2>
            <p>{authTab === "login" ? "Access your swap requests, messages, and match dashboard." : "Join the community and start exchanging skills for free."}</p>

            <div className="home-auth-tabs" role="tablist">
              <button type="button" className={authTab === "login" ? "active" : ""} onClick={() => { setAuthTab("login"); setAuthError(""); }}>Sign In</button>
              <button type="button" className={authTab === "register" ? "active" : ""} onClick={() => { setAuthTab("register"); setAuthError(""); }}>Register</button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              {authTab === "register" && (
                <label>Name<input required value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} placeholder="Your name" /></label>
              )}
              <label>Email Address<input required type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} placeholder="name@example.com" /></label>
              <label>Password<input required type="password" minLength={authTab === "register" ? 10 : 6} value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} placeholder="••••••••" /></label>
              {authTab === "register" && <small className="home-auth-password-help">Use 10+ characters with uppercase, lowercase, a number, and a special character.</small>}
              {authTab === "register" && <label>Confirm Password<input required type="password" minLength="10" value={authForm.confirmPassword} onChange={(event) => setAuthForm({ ...authForm, confirmPassword: event.target.value })} placeholder="Re-enter your password" /></label>}
              {authError && <p className="home-auth-error">{authError}</p>}
              <button className="home-auth-submit" disabled={authLoading}>{authLoading ? "Please wait..." : authTab === "login" ? "Sign In" : "Start Swapping Free"}</button>
            </form>
          </div>
        </div>
      )}


      {/* Features */}
      <section className="home-features">
        <div className="container">

        <div className="text-center mb-5">
          <h2 className="fw-bold">Why Choose Skill Swap?</h2>
          <p className="text-muted">
            Everything you need to learn, teach, and connect.
          </p>
        </div>

        <div className="row g-4">

          <div className="col-md-4">
            <div className="glass-card text-center h-100">
              <FaLaptopCode size={55} className="text-primary mb-3" />
              <h4>Learn New Skills</h4>
              <p>
                Access tutorials, learn from experienced users, and improve your
                knowledge step by step.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="glass-card text-center h-100">
              <FaExchangeAlt size={55} className="text-success mb-3" />
              <h4>Exchange Knowledge</h4>
              <p>
                Teach what you know and receive another valuable skill in
                return.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="glass-card text-center h-100">
              <FaUsers size={55} className="text-danger mb-3" />
              <h4>Build Connections</h4>
              <p>
                Meet learners, mentors, and professionals to grow your network.
              </p>
            </div>
          </div>

        </div>

        </div>
      </section>

      {/* Popular Skills */}
      {/* Popular Skills */}

      <section className="skills-section">

        <div className="container">

          <div className="text-center mb-5">

            <h2 className="section-title">
              Popular Skills
            </h2>

            <p className="section-subtitle">
              Discover the most requested skills from our growing community.
            </p>

          </div>

          <div className="row g-4">

            <div className="col-lg-3 col-md-6">

              <div className="skill-card">

                <img
                  src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg"
                  alt="React"
                />

                <h4>React JS</h4>

                <p>120+ Learners</p>

              </div>

            </div>

            <div className="col-lg-3 col-md-6">

              <div className="skill-card">

                <img
                  src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg"
                  alt="Node"
                />

                <h4>Node JS</h4>

                <p>100+ Learners</p>

              </div>

            </div>

            <div className="col-lg-3 col-md-6">

              <div className="skill-card">

                <img
                  src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg"
                  alt="MongoDB"
                />

                <h4>MongoDB</h4>

                <p>90+ Learners</p>

              </div>

            </div>

            <div className="col-lg-3 col-md-6">

              <div className="skill-card">

                <img
                  src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg"
                  alt="JavaScript"
                />

                <h4>JavaScript</h4>

                <p>150+ Learners</p>

              </div>

            </div>

          </div>

        </div>

      </section>

      <section className="category-section">
        <div className="container">
          <div className="category-heading">
            <div><span>EXPLORE CATEGORIES</span><h2>Popular Swap Categories</h2></div>
            <p>Find members and mentors in the skill area you want to explore.</p>
          </div>
          <div className="category-grid">
            {skillCategories.map((category, index) => {
              const Icon = categoryIcons[index];
              return <article className="category-card" key={category.name}>
                <div className="category-card-top"><span className="category-icon"><Icon /></span><small>{category.skills.length}+ Skills</small></div>
                <h3>{category.name}</h3><p>{category.description}</p>
                <div className="category-tags">{category.skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>
                <Link to={`/browse-skills?category=${encodeURIComponent(category.name)}`} className="category-browse">Browse {category.name} <FaArrowRight /></Link>
              </article>;
            })}
          </div>
        </div>
      </section>

      {/* Guest skill-match preview */}
      <section className="guest-matches-section">
        <div className="container guest-matches-panel">
          <div className="guest-matches-intro">
            <div>
              <span className="guest-match-label">✧ AUTOMATED SKILL MATCHING ENGINE</span>
              <h2>Instant Mutual Skill Overlap</h2>
              <p>Discover members who teach the skills you want and are ready to learn something new.</p>
            </div>
            <Link to="/register" className="guest-matches-link">
              Find Your Top Matches <FaArrowRight />
            </Link>
          </div>

          <div className="guest-match-grid">
            {featuredUsers.map((user) => (
              <article className="guest-match-card" key={user._id}>
                <header className="guest-match-profile">
                  {user.profileImage ? (
                    <img src={`http://localhost:5000${user.profileImage}`} alt={`${user.name}'s profile`} />
                  ) : (
                    <span className="guest-match-avatar">{user.name?.charAt(0).toUpperCase()}</span>
                  )}
                  <div>
                    <h3>{user.name}</h3>
                    <p><FaMapMarkerAlt /> {user.location || "Community member"}</p>
                  </div>
                  <span className="guest-match-level">{user.experienceLevel}</span>
                </header>

                <p className="guest-match-bio">{user.bio || "Ready to exchange knowledge and grow with the SkillSwap community."}</p>

                <div className="guest-match-skills teaches">
                  <h4>They can teach you</h4>
                  <div>{(user.skillsOffered || []).slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>
                </div>
                <div className="guest-match-skills wants">
                  <h4>They want to learn</h4>
                  <div>{(user.skillsWanted || []).slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>
                </div>

                <Link to="/register" className="guest-match-request"><FaSyncAlt /> Request Skill Swap</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="guest-learning-section">
        <div className="container">
          <div className="guest-learning-heading"><span><FaGraduationCap /> GUIDED LEARNING</span><h2>Build skills with a clear path</h2><p>Explore a complete learning journey: tutorial, practice, task, submission, peer feedback, and skill completion.</p></div>
          <div className="guest-learning-grid">
            {guestLearningPaths.map(([skill, description]) => <article key={skill}><span>BEGINNER PATH</span><h3>{skill}</h3><p>{description}</p><Link to="/learning-sessions">Log in to start <FaArrowRight /></Link></article>)}
          </div>
        </div>
      </section>

      <section className="home-faq-section">
        <div className="container">
          <div className="home-faq-heading">
            <span>GOT QUESTIONS?</span>
            <h2>Frequently Asked Questions</h2>
            <p>Everything you need to know about setting up your profile, sending requests, and trading skills safely.</p>
          </div>

          <div className="home-faq-list">
            {homeFaqs.map(([question, answer], index) => {
              const isOpen = openFaq === index;
              const answerId = `home-faq-answer-${index}`;

              return (
                <article className={`home-faq-item${isOpen ? " is-open" : ""}`} key={question}>
                  <button type="button" className="home-faq-question" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenFaq(isOpen ? null : index)}>
                    <span className="home-faq-icon"><FaQuestionCircle /></span>
                    <span>{question}</span>
                    <FaChevronDown className="home-faq-chevron" aria-hidden="true" />
                  </button>
                  <div id={answerId} className="home-faq-answer" hidden={!isOpen}>{answer}</div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="home-cta-section text-center">
        <div className="container home-cta-card">
          <span className="home-cta-eyebrow">✧ Start Trading Today</span>
          <h2>Ready to Swap Your First Skill?</h2>
          <p>Join thousands of creators, software engineers, designers, and mentors trading knowledge globally. Register in under 60 seconds.</p>
          <div className="home-cta-actions">
            <Link to="/register" className="home-cta-primary">Create Free Profile <FaArrowRight /></Link>
            <Link to="/browse-users" className="home-cta-secondary">Explore Swapper Directory</Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Home;
