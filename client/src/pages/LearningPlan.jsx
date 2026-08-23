import { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FaFileAlt, FaUpload, FaVideo } from "react-icons/fa";
import "./LearningPlan.css";

const emptyGoal = () => ({ title: "", description: "", videoUrl: "" });

const youtubeEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    let id = parsed.searchParams.get("v");
    if (parsed.hostname.includes("youtu.be")) id = parsed.pathname.slice(1);
    if (parsed.pathname.startsWith("/embed/")) id = parsed.pathname.split("/")[2];
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
};

function LearningPlan() {
  const { swapId } = useParams();
  const { user } = useContext(AuthContext);
  const [plan, setPlan] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", goals: [emptyGoal()] });
  const [loading, setLoading] = useState(true);
  const [materialMessage, setMaterialMessage] = useState("");
  const [uploadingGoal, setUploadingGoal] = useState("");

  useEffect(() => { fetchPlan(); }, [swapId]);

  const fetchPlan = async () => {
    try {
      const response = await API.get(`/learning-plans/${swapId}`);
      setPlan(response.data);
    } catch (error) {
      if (error.response?.status === 404) setPlan(null);
    } finally {
      setLoading(false);
    }
  };

  const updateForm = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const updateGoalField = (index, field, value) => {
    const goals = form.goals.map((goal, goalIndex) => goalIndex === index ? { ...goal, [field]: value } : goal);
    setForm({ ...form, goals });
  };
  const addGoal = () => setForm({ ...form, goals: [...form.goals, emptyGoal()] });
  const removeGoal = (index) => setForm({ ...form, goals: form.goals.filter((_, goalIndex) => goalIndex !== index) });

  const createPlan = async (event) => {
    event.preventDefault();
    try {
      await API.post("/learning-plans", { swapId, ...form });
      fetchPlan();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to create plan");
    }
  };

  const updateGoal = async (goalId, completed) => {
    try {
      const response = await API.put(`/learning-plans/${plan._id}/goals/${goalId}`, { completed });
      setPlan(response.data.plan);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update goal");
    }
  };

  const uploadMaterial = async (goalId, field, files) => {
    if (!files?.length) return;
    setUploadingGoal(goalId);
    setMaterialMessage("");
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append(field, file));
    try {
      const response = await API.post(`/learning-plans/${plan._id}/goals/${goalId}/material`, formData, { headers: { "Content-Type": "multipart/form-data" } });
      setPlan(response.data.plan);
      setMaterialMessage("Lesson material uploaded successfully.");
    } catch (error) {
      setMaterialMessage(error.response?.data?.message || "Unable to upload lesson material.");
    } finally {
      setUploadingGoal("");
    }
  };

  if (loading) return <div className="page-loader">Loading...</div>;

  const currentUserId = user?._id || user?.id;
  const isPlanOwner = plan && String(plan.createdBy?._id || plan.createdBy) === String(currentUserId);

  return (
    <>
      <Navbar />
      <main className="learning-page"><div className="learning-container">
        <div className="learning-heading"><span>YOUR LEARNING JOURNEY</span><h1>Learning Plan</h1><p>Share lesson material and complete goals together, step by step.</p></div>
        {!plan ? (
          <form className="plan-form" onSubmit={createPlan}>
            <h2>Create Your Learning Plan</h2>
            <input name="title" placeholder="Plan title" value={form.title} onChange={updateForm} required />
            <textarea name="description" placeholder="What will your partner learn?" value={form.description} onChange={updateForm} />
            <div className="goal-editor"><h3>Goals and learning material</h3><p>Add a YouTube link now, then upload lesson videos and notes once the plan is created.</p>
              {form.goals.map((goal, index) => <div className="goal-fields" key={index}>
                <input placeholder="Goal title" value={goal.title} onChange={(event) => updateGoalField(index, "title", event.target.value)} required />
                <textarea placeholder="Goal details or instructions" value={goal.description} onChange={(event) => updateGoalField(index, "description", event.target.value)} />
                <input type="url" placeholder="YouTube video link (optional)" value={goal.videoUrl} onChange={(event) => updateGoalField(index, "videoUrl", event.target.value)} />
                {form.goals.length > 1 && <button type="button" className="remove-goal" onClick={() => removeGoal(index)}>Remove goal</button>}
              </div>)}
              <button type="button" className="add-goal" onClick={addGoal}>+ Add another goal</button>
            </div>
            <button type="submit">Create Learning Plan</button>
          </form>
        ) : <>
          <div className="plan-card"><div><h2>{plan.title}</h2><p>{plan.description}</p><small>{isPlanOwner ? "You created this learning plan." : `Created by ${plan.createdBy?.name || "your learning partner"}. Complete goals when you finish learning them.`}</small></div><div className="progress-circle">{plan.progress}%</div></div>
          <div className="goals-card"><h2>Learning Goals</h2>
            {plan.goals.map((goal) => <div className={`goal-item ${goal.completed ? "goal-completed" : ""}`} key={goal._id}>
              <input type="checkbox" checked={goal.completed} disabled={isPlanOwner} onChange={(event) => updateGoal(goal._id, event.target.checked)} aria-label={`Mark ${goal.title} complete`} />
              <div className="goal-content"><h3>{goal.title}</h3>{goal.description && <p>{goal.description}</p>}{youtubeEmbedUrl(goal.videoUrl) && <iframe className="goal-video" src={youtubeEmbedUrl(goal.videoUrl)} title={`${goal.title} video`} allowFullScreen />}{goal.videoUrl && !youtubeEmbedUrl(goal.videoUrl) && <a href={goal.videoUrl} target="_blank" rel="noreferrer">Open learning video</a>}{goal.uploadedVideo?.url && <video className="goal-uploaded-video" controls src={`http://localhost:5000${goal.uploadedVideo.url}`}>Your browser does not support video playback.</video>}{goal.notes?.length > 0 && <div className="goal-notes"><b>Notes and resources</b>{goal.notes.map((note) => <a key={note._id || note.url} href={`http://localhost:5000${note.url}`} target="_blank" rel="noreferrer">{note.fileName}</a>)}</div>}{isPlanOwner && <div className="goal-material-uploader"><p>Add learning material for this goal</p><div className="material-upload-actions"><label className={`material-upload-card${uploadingGoal === goal._id ? " disabled" : ""}`}><FaVideo /><span><b>Upload video</b><small>MP4, WebM, or MOV</small></span><FaUpload className="material-upload-icon" /><input type="file" accept="video/mp4,video/webm,video/quicktime" disabled={uploadingGoal === goal._id} onChange={(event) => uploadMaterial(goal._id, "video", event.target.files)} /></label><label className={`material-upload-card${uploadingGoal === goal._id ? " disabled" : ""}`}><FaFileAlt /><span><b>Upload notes</b><small>PDF, TXT, DOC, or DOCX</small></span><FaUpload className="material-upload-icon" /><input type="file" accept=".pdf,.txt,.doc,.docx" multiple disabled={uploadingGoal === goal._id} onChange={(event) => uploadMaterial(goal._id, "notes", event.target.files)} /></label></div>{uploadingGoal === goal._id && <small className="uploading-material">Uploading material…</small>}</div>}</div>
            </div>)}
            {materialMessage && <p className="material-message">{materialMessage}</p>}
            {isPlanOwner && <p className="completion-note">Your learning partner will mark each goal complete after studying it.</p>}
          </div>
        </>}
      </div></main>
      <Footer />
    </>
  );
}

export default LearningPlan;
