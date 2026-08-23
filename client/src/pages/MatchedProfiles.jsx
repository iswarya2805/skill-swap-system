import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaUser } from "react-icons/fa";
import Navbar from "../components/Navbar";
import "./MatchedProfiles.css";

function MatchAvatar({ user }) {
  const [hasImage, setHasImage] = useState(Boolean(user.profileImage));

  if (!hasImage) {
    return <div className="match-avatar-placeholder" aria-label={`${user.name}'s profile placeholder`}><FaUser /></div>;
  }

  return (
    <img
      src={`http://localhost:5000${user.profileImage}`}
      alt={user.name}
      onError={() => setHasImage(false)}
    />
  );
}

const MatchedProfiles = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = sessionStorage.getItem("token");

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/users/matches",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.ok) {
          setMatches(data);
        } else {
          console.log(data.message);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [token]);

  if (loading) {
    return <><Navbar /><h2 style={{ textAlign: "center" }}>Loading...</h2></>;
  }

  return (
    <>
      <Navbar />
      <div className="matched-container">
        <h1>Matched Profiles</h1>

      {matches.length === 0 ? (
        <p>No matching users found.</p>
      ) : (
        <div className="match-grid">
          {matches.map((user) => (
            <div className="match-card" key={user._id}>
              <MatchAvatar user={user} />

              <h3>{user.name}</h3>

              <p className="match-score"><strong>{user.matchPercentage}% mutual match</strong><span>{user.totalMatches} shared skill connection{user.totalMatches === 1 ? "" : "s"}</span></p>

              <div className="skills">
                <h4>Can Teach You</h4>

                {user.offerMatch.length > 0 ? (
                  user.offerMatch.map((skill, index) => (
                    <span className="badge green" key={index}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>None</p>
                )}
              </div>

              <div className="skills">
                <h4>Needs From You</h4>

                {user.wantMatch.length > 0 ? (
                  user.wantMatch.map((skill, index) => (
                    <span className="badge blue" key={index}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>None</p>
                )}
              </div>

              <div className="buttons">
                <Link to={`/user/${user._id}`} className="view-btn">
                  View Profile
                </Link>
                <Link to={`/user/${user._id}#swap-request`} className="swap-btn">
                  Send Swap Request
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </>
  );
};

export default MatchedProfiles;
