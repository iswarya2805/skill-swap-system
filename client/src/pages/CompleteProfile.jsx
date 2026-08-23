import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import API from "../services/api";
import skills from "../data/skills";
import "./completeprofile.css";

function CompleteProfile() {

    const navigate = useNavigate();
    const location = useLocation();

    const [profile, setProfile] = useState({
        name: location.state?.name || "",
        email: location.state?.email || "",
        bio: "",
        location: "",
        skillsOffered: [],
        skillsWanted: [],
        experienceLevel: "",
        availability: "",
        isPaidMentor: false,
        paidSkill: { title: "", description: "", price: "" }
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [formMessage, setFormMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [otherSkillField, setOtherSkillField] = useState("");
    const [otherSkill, setOtherSkill] = useState("");

    const completedFields = [profile.bio, profile.location, profile.skillsOffered.length, profile.skillsWanted.length, profile.experienceLevel, profile.availability, preview].filter(Boolean).length;
    const profileProgress = Math.round((completedFields / 7) * 100);
    const canCompleteProfile = Boolean(profile.bio.trim() && profile.location.trim() && profile.skillsOffered.length && profile.skillsWanted.length && profile.experienceLevel && profile.availability && preview);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {

        try {

            const res = await API.get("/users/profile");

            setProfile({
                name: res.data.name,
                email: res.data.email,
                bio: res.data.bio || "",
                location: res.data.location || "",
                skillsOffered: res.data.skillsOffered || [],
                skillsWanted: res.data.skillsWanted || [],
                experienceLevel: res.data.experienceLevel || "",
                availability: res.data.availability || "",
                isPaidMentor: Boolean(res.data.isPaidMentor),
                paidSkill: { title: res.data.paidSkill?.title || "", description: res.data.paidSkill?.description || "", price: res.data.paidSkill?.price || "" }
            });

            if (res.data.profileImage) {
                setPreview(
                    `http://localhost:5000${res.data.profileImage}`
                );
            }

        } catch (error) {

            console.log(error);

        }

    };

    const handleChange = (e) => {

        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });

    };

    const handleImage = (e) => {

        const file = e.target.files[0];

        if (!file) return;

        setImage(file);

        setPreview(URL.createObjectURL(file));

    };

    const handleSkills = (e, field) => {

        const value = e.target.value;

        if (!value) return;

        if (value === "__other__") {
            setOtherSkillField(field);
            return;
        }

        if (profile[field].includes(value)) return;

        setProfile({
            ...profile,
            [field]: [...profile[field], value]
        });

    };

    const handlePaidSkillChange = (e) => {
        setProfile({ ...profile, paidSkill: { ...profile.paidSkill, [e.target.name]: e.target.value } });
    };

    const addOtherSkill = () => {
        const skill = otherSkill.trim();
        if (!skill || !otherSkillField || profile[otherSkillField].includes(skill)) return;
        setProfile({ ...profile, [otherSkillField]: [...profile[otherSkillField], skill] });
        setOtherSkill("");
        setOtherSkillField("");
    };

    const removeSkill = (field, skill) => {

        setProfile({
            ...profile,
            [field]: profile[field].filter(
                (item) => item !== skill
            )
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setFormMessage("");

        if (!canCompleteProfile) {
            setFormMessage("Complete your bio, location, photo, skills to teach, skills to learn, experience, and availability before continuing.");
            return;
        }

        if (profile.isPaidMentor && (!profile.paidSkill.title.trim() || !profile.paidSkill.description.trim() || Number(profile.paidSkill.price) <= 0)) {
            setFormMessage("Add a title, description, and price for your paid skill.");
            return;
        }

        setSubmitting(true);

        try {

            await API.put("/users/profile", profile);

            if (image) {

                const formData = new FormData();

                formData.append("profileImage", image);

                await API.put(
                    "/users/upload",
                    formData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data"
                        }
                    }
                );

            }

            setFormMessage("Profile saved successfully. Taking you to your dashboard…");

            setTimeout(() => navigate("/dashboard"), 700);

        } catch (error) {

            setFormMessage(error.response?.data?.message || "Unable to save your profile. Please try again.");

        } finally {

            setSubmitting(false);

        }

    };

    return (

        <>
            <div className="complete-page">
                <Navbar />



                <div className="container complete-container">

                    <div className="complete-card">

                        <h2 className="complete-title">
                            Complete Your Profile
                        </h2>

                        <div className="profile-progress" aria-label={`Profile ${profileProgress}% complete`}>
                            <div className="profile-progress-copy"><span>Profile readiness</span><b>{profileProgress}%</b></div>
                            <div className="profile-progress-track"><span style={{ width: `${profileProgress}%` }} /></div>
                            <p>Adding your skills and availability helps us find better swap matches.</p>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="text-center mb-4">

                                <div className="image-preview">

                                    {preview ? (

                                        <img
                                            src={preview}
                                            alt="Profile"
                                        />

                                    ) : (

                                        <span>👤</span>

                                    )}

                                </div>

                                <input
                                    type="file"
                                    className="form-control mt-3"
                                    accept="image/*"
                                    onChange={handleImage}
                                    required
                                />

                            </div>

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label>Name</label>

                                    <input
                                        className="complete-input"
                                        value={profile.name}
                                        readOnly
                                    />

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label>Email</label>

                                    <input
                                        className="complete-input"
                                        value={profile.email}
                                        readOnly
                                    />

                                </div>

                            </div>

                            <div className="mb-3">

                                <label>Bio</label>

                                <textarea
                                    rows="4"
                                    className="complete-input"
                                    name="bio"
                                    value={profile.bio}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div className="mb-3">

                                <label>Location</label>

                                <input
                                    className="complete-input"
                                    name="location"
                                    value={profile.location}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div className="mb-4">

                                <label>Skills Offered</label>

                                <select
                                    className="complete-input"
                                    onChange={(e) =>
                                        handleSkills(e, "skillsOffered")
                                    }
                                >

                                    <option value="">
                                        Select Skill
                                    </option>

                                    <option value="__other__">Other — add your own skill</option>

                                    {skills.map((skill) => (

                                        <option
                                            key={skill}
                                            value={skill}
                                        >
                                            {skill}
                                        </option>

                                    ))}

                                </select>

                                {otherSkillField === "skillsOffered" && <div className="other-skill-input"><input className="complete-input" value={otherSkill} onChange={(event) => setOtherSkill(event.target.value)} placeholder="Type the skill you can teach" /><button type="button" onClick={addOtherSkill}>Add skill</button></div>}

                                <div className="chips">

                                    {profile.skillsOffered.map((skill) => (

                                        <span
                                            key={skill}
                                            className="chip"
                                        >

                                            {skill}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeSkill(
                                                        "skillsOffered",
                                                        skill
                                                    )
                                                }
                                            >

                                                ×

                                            </button>

                                        </span>

                                    ))}

                                </div>

                            </div>

                            <div className="mb-4">

                                <label>Skills Wanted</label>

                                <select
                                    className="complete-input"
                                    onChange={(e) =>
                                        handleSkills(e, "skillsWanted")
                                    }
                                >

                                    <option value="">
                                        Select Skill
                                    </option>

                                    <option value="__other__">Other — add your own skill</option>

                                    {skills.map((skill) => (

                                        <option
                                            key={skill}
                                            value={skill}
                                        >
                                            {skill}
                                        </option>

                                    ))}

                                </select>

                                {otherSkillField === "skillsWanted" && <div className="other-skill-input"><input className="complete-input" value={otherSkill} onChange={(event) => setOtherSkill(event.target.value)} placeholder="Type the skill you want to learn" /><button type="button" onClick={addOtherSkill}>Add skill</button></div>}

                                <div className="chips">

                                    {profile.skillsWanted.map((skill) => (

                                        <span
                                            key={skill}
                                            className="chip"
                                        >

                                            {skill}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeSkill(
                                                        "skillsWanted",
                                                        skill
                                                    )
                                                }
                                            >

                                                ×

                                            </button>

                                        </span>

                                    ))}

                                </div>

                            </div>

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label>Experience</label>

                                    <select
                                        className="complete-input"
                                        name="experienceLevel"
                                        value={profile.experienceLevel}
                                        onChange={handleChange}
                                        required
                                    >

                                        <option value="" disabled>Select experience</option>
                                        <option>Beginner</option>

                                        <option>Intermediate</option>

                                        <option>Advanced</option>

                                    </select>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label>Availability</label>

                                    <select
                                        className="complete-input"
                                        name="availability"
                                        value={profile.availability}
                                        onChange={handleChange}
                                        required
                                    >

                                        <option value="" disabled>Select availability</option>
                                        <option>Flexible</option>

                                        <option>Weekdays</option>

                                        <option>Weekends</option>

                                        <option>Evenings</option>

                                    </select>

                                </div>

                            </div>

                            <div className="mb-4">
                                <label className="paid-skill-choice"><input type="checkbox" checked={profile.isPaidMentor} onChange={(event) => setProfile({ ...profile, isPaidMentor: event.target.checked })} /> Do you offer a paid skill session?</label>
                                {profile.isPaidMentor && <div className="paid-skill-fields">
                                    <label>Paid skill title<input className="complete-input" name="title" value={profile.paidSkill.title} onChange={handlePaidSkillChange} placeholder="e.g. One-to-one React mentoring" required /></label>
                                    <label>Description<textarea className="complete-input" name="description" value={profile.paidSkill.description} onChange={handlePaidSkillChange} placeholder="What is included in this session?" required /></label>
                                    <label>Price per session (₹)<input className="complete-input" type="number" min="1" name="price" value={profile.paidSkill.price} onChange={handlePaidSkillChange} required /></label>
                                </div>}
                            </div>

                            {formMessage && <p className={`profile-form-message${formMessage.includes("successfully") ? " success" : ""}`}>{formMessage}</p>}

                            <button className="complete-btn" disabled={submitting || !canCompleteProfile}>

                                {submitting ? "Saving profile…" : "Complete Registration"}

                            </button>

                        </form>

                    </div>

                </div>

            </div>

            <Footer />

        </>

    );

}

export default CompleteProfile;
