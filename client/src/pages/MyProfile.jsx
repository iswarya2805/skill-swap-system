import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaUser } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import "./userProfile.css";

function MyProfile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/users/profile");
        setUser(res.data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchProfile();
  }, []);

  if (!user) {
    return <h3>Loading profile...</h3>;
  }

  return (
    <>
      <div className="profile-page">
        <Navbar />

        <div className="container profile-container">
          <div className="profile-card mb-5 text-center">
            {user.profileImage ? (
              <img
                src={`http://localhost:5000${user.profileImage}`}
                alt={user.name}
                className="my-profile-image"
              />
            ) : (
              <div className="profile-avatar">
                <FaUser />
              </div>
            )}

            <h2 className="profile-name">{user.name}</h2>

            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Bio:</strong> {user.bio || "No bio available"}</p>
            <p><strong>Location:</strong> {user.location || "Not added"}</p>
            <p><strong>Experience:</strong> {user.experienceLevel}</p>
            <p><strong>Availability:</strong> {user.availability}</p>

            <p>
              <strong>Skills Offered:</strong>{" "}
              {user.skillsOffered?.join(", ") || "Not added"}
            </p>

            <p>
              <strong>Skills Wanted:</strong>{" "}
              {user.skillsWanted?.join(", ") || "Not added"}
            </p>

            <div className="completed-skills-profile">
              <h3>Completed Skills</h3>
              {user.completedSkills?.length ? <div>{user.completedSkills.map((skill) => <span key={skill._id || `${skill.skill}-${skill.completedAt}`}>✓ {skill.skill} · {skill.level}</span>)}</div> : <p>Complete a Learning Session to earn your first skill badge.</p>}
            </div>

            <Link to="/profile/edit" className="profile-btn">
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default MyProfile;
