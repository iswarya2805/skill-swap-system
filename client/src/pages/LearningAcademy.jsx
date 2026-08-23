import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowRight, FaBookOpen, FaCheckCircle, FaFileAlt, FaLock, FaPlayCircle, FaStar, FaTasks, FaTimes, FaUserTie } from "react-icons/fa";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { openRazorpayCheckout } from "../services/razorpayCheckout";
import "./LearningAcademy.css";

const assetUrl = (url) => url?.startsWith("/") ? `http://localhost:5000${url}` : url;

function LearningAcademy({ view = "catalog" }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [work, setWork] = useState({ title: "", workLink: "", notes: "" });

  const load = async () => {
    setMessage("");
    try {
      const url = view === "catalog" ? "/academy/courses" : view === "course" ? `/academy/courses/${courseId}` : view === "mine" ? "/academy/my-learning" : `/academy/courses/${courseId}/learning`;
      const { data: response } = await API.get(url); setData(response);
    } catch (error) { setMessage(error.response?.data?.message || "Unable to load Learning Academy."); }
  };
  useEffect(() => {
    const fetchAcademy = async () => {
      try {
        const url = view === "catalog" ? "/academy/courses" : view === "course" ? `/academy/courses/${courseId}` : view === "mine" ? "/academy/my-learning" : `/academy/courses/${courseId}/learning`;
        const { data: response } = await API.get(url);
        setData(response);
      } catch (error) { setMessage(error.response?.data?.message || "Unable to load Learning Academy."); }
    };
    fetchAcademy();
  }, [courseId, view]);
  const enroll = async () => { if (data?.course?.accessType === "paid") { setPaymentMessage(""); setPaymentModal(true); return; } setSubmitting(true); try { await API.post(`/academy/courses/${courseId}/enroll`); navigate(`/academy/my-learning/${courseId}`); } catch (error) { setMessage(error.response?.data?.message || "Unable to enroll right now."); } finally { setSubmitting(false); } };
  const preparePayment = async () => {
    setSubmitting(true);
    setPaymentMessage("");
    try {
      const { data: response } = await API.post(`/academy/courses/${courseId}/checkout-intent`);
      await openRazorpayCheckout({
        keyId: response.keyId,
        order: response.order,
        name: "SkillSwap Learning Academy",
        description: response.payment.course,
        onSuccess: async (payment) => {
          setSubmitting(true);
          setPaymentMessage("Verifying your payment…");
          try {
            const { data: verification } = await API.post(`/academy/courses/${courseId}/verify-payment`, payment);
            setPaymentModal(false);
            navigate(`/academy/my-learning/${verification.courseId}`);
          } catch (error) {
            setPaymentMessage(error.response?.data?.message || "Payment was received, but we could not verify it. Please contact support with your Razorpay payment ID.");
          } finally {
            setSubmitting(false);
          }
        }
      });
    } catch (error) {
      setPaymentMessage(error.response?.data?.message || error.message || "Unable to open Razorpay checkout.");
    } finally {
      setSubmitting(false);
    }
  };
  const complete = async (type, key) => { try { const { data: response } = await API.put(`/academy/courses/${courseId}/complete`, { type, key }); setMessage(response.message); load(); } catch (error) { setMessage(error.response?.data?.message || "Unable to update progress."); } };
  const submitWork = async (event) => { event.preventDefault(); setSubmitting(true); try { const { data: response } = await API.post(`/academy/courses/${courseId}/submissions`, work); setMessage(response.message); setWork({ title: "", workLink: "", notes: "" }); load(); } catch (error) { setMessage(error.response?.data?.message || "Unable to submit work."); } finally { setSubmitting(false); } };

  const shell = (content) => <><Navbar /><main className="academy-page"><div className="academy-container">{content}</div></main>{paymentModal && <div className="academy-payment-backdrop" onMouseDown={() => setPaymentModal(false)}><div className="academy-payment-modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}><button onClick={() => setPaymentModal(false)} aria-label="Close payment"><FaTimes /></button><span>COURSE PAYMENT</span><h2>{data?.course?.title}</h2><p>Securely enroll in this tutor course. Razorpay checkout will open here when payment credentials are connected.</p><b>₹{data?.course?.price?.toLocaleString("en-IN")}</b><button className="academy-payment-action" onClick={preparePayment} disabled={submitting}>{submitting ? "Preparing payment…" : "Continue to Razorpay"}</button>{paymentMessage && <p>{paymentMessage}</p>}</div></div>}<Footer /></>;
  if (message && !data) return shell(<p className="academy-message">{message}</p>);
  if (!data) return shell(<p className="academy-message">Loading Learning Academy…</p>);
  if (view === "catalog" && !Array.isArray(data)) return shell(<p className="academy-message">The course catalogue returned an unexpected response. Restart the backend and try again.</p>);
  if (view === "course" && !data.course) return shell(<p className="academy-message">This course could not be opened. Restart the backend and try again.</p>);
  if (view === "mine" && !Array.isArray(data.courses)) return shell(<p className="academy-message">My Learning is unavailable right now. Please try again.</p>);
  if (view === "learning" && (!data.course || !data.enrollment)) return shell(<p className="academy-message">This course workspace is unavailable. Please enroll first, then try again.</p>);

  if (view === "catalog") return shell(<><header className="academy-hero"><span>LEARNING ACADEMY</span><h1>Learn directly from approved tutors.</h1><p>Choose a structured tutor course—separate from Skill Swap—and follow its roadmap at your own pace.</p><Link to="/academy/my-learning">My Learning <FaArrowRight /></Link></header><section className="academy-course-grid">{data.map((course) => <article className="academy-course-card" key={course._id}>{course.thumbnail ? <img src={assetUrl(course.thumbnail)} alt="" /> : <div className="academy-default-thumbnail" aria-label="Default course thumbnail"><FaBookOpen /></div>}<span>{course.skill} · {course.level}</span><h2>{course.title}</h2><p>{course.description}</p><div><b><FaUserTie /> {course.tutor?.name}</b><small><FaStar /> {course.rating ? `${course.rating}/5` : "New"} · {course.learners} learners</small></div><footer><em className={course.accessType}>{course.accessType === "paid" ? `Paid · ₹${course.price}` : "Free"}</em><Link to={`/academy/courses/${course._id}`}>View course <FaArrowRight /></Link></footer></article>)}</section></>);

  if (view === "course") { const { course, enrolled } = data; return shell(<><Link className="academy-back" to="/academy">← Learning Academy</Link><section className="academy-course-detail"><span>{course.skill} · {course.level}</span><h1>{course.title}</h1><p>{course.description}</p><div className="academy-tutor"><FaUserTie /><div><b>{course.tutor?.name}</b><small>{course.tutor?.bio || "Approved SkillSwap tutor"}</small></div><strong><FaStar /> {course.rating ? `${course.rating}/5` : "New"}<small>{course.learners} learners</small></strong></div><h2>Course roadmap</h2><ol className="academy-roadmap">{course.modules?.map((module, index) => <li key={`${module.title}-${index}`}><b>{module.title}</b>{module.description && <span>{module.description}</span>}</li>)}</ol><div className="academy-enroll"><span className={course.accessType}>{course.accessType === "paid" ? `Paid course · ₹${course.price}` : "Free course"}</span>{enrolled ? <Link to={`/academy/my-learning/${course._id}`}>Continue Learning <FaArrowRight /></Link> : <button onClick={enroll} disabled={submitting}>{submitting ? "Enrolling…" : "Enroll in course"}</button>}</div>{message && <p className="academy-message">{message}</p>}</section></>); }

  if (view === "mine") return shell(<><header className="academy-my-header"><div><span>MY LEARNING</span><h1>Tutor learning dashboard</h1><p>Only your tutor-created courses appear here. Skill Swaps stay separate.</p></div><Link to="/academy">Browse courses <FaArrowRight /></Link></header><section className="academy-stats"><div><b>{data.active}</b><span>Active courses</span></div><div><b>{data.completed}</b><span>Completed courses</span></div><div><b>{data.overallProgress}%</b><span>Overall progress</span></div></section><section className="academy-learning-list">{data.courses.length ? data.courses.map((course) => <article key={course._id}><div><span>{course.status === "completed" ? <FaCheckCircle /> : <FaBookOpen />} {course.status === "completed" ? "Completed" : "Active"}</span><h2>{course.title}</h2><p>Tutor: {course.tutor?.name} · {course.currentLesson ? `Current: ${course.currentLesson}` : "Roadmap completed"}</p></div><div className="academy-progress"><b>{course.progress}%</b><i><span style={{ width: `${course.progress}%` }} /></i><Link to={`/academy/my-learning/${course._id}`}>{course.status === "completed" ? "Review course" : "Continue Learning"} <FaArrowRight /></Link></div></article>) : <p className="academy-message">You have not enrolled in a tutor course yet.</p>}</section></>);

  const { course, enrollment, currentLesson, nextLesson } = data;
  return shell(<><Link className="academy-back" to="/academy/my-learning">← My Learning</Link><section className="academy-workspace"><header><div><span>{course.skill} · {course.level}</span><h1>{course.title}</h1><p>Tutor: {course.tutor?.name}</p></div><div className="academy-workspace-progress"><b>{enrollment.progress}%</b><small>{enrollment.status}</small></div></header>{message && <p className="academy-message">{message}</p>}{currentLesson && <div className="academy-current"><FaPlayCircle /><div><span>CURRENT LESSON</span><b>{currentLesson.title}</b><small>{nextLesson ? `Next: ${nextLesson.title}` : "Final lesson"}</small></div></div>}<section className="academy-content"><h2><FaBookOpen /> Roadmap modules</h2>{course.modules.map((module) => <article className={module.completed ? "done" : ""} key={module.key}><span>{module.completed ? <FaCheckCircle /> : <FaLock />}</span><div><b>{module.title}</b><small>{module.description || "Tutor roadmap module"}</small></div>{!module.completed && <button onClick={() => complete("module", module.key)}>Mark complete</button>}</article>)}</section><section className="academy-content"><h2><FaBookOpen /> Lessons</h2>{course.lessons.map((lesson) => <article className={lesson.completed ? "done" : ""} key={lesson.key}><span>{lesson.completed ? <FaCheckCircle /> : <FaLock />}</span><div><b>{lesson.title}</b><small>{lesson.moduleTitle || "Course lesson"}</small></div>{!lesson.completed && <button onClick={() => complete("lesson", lesson.key)}>Mark complete</button>}</article>)}</section><section className="academy-resources"><h2><FaFileAlt /> Tutor resources</h2><div>{[...(course.videos || []), ...(course.notes || []), ...(course.images || [])].map((resource, index) => <a key={`${resource.url}-${index}`} href={assetUrl(resource.url)} target="_blank" rel="noreferrer">{resource.type === "video" ? <FaPlayCircle /> : <FaFileAlt />} {resource.title || "Open resource"}</a>)}</div></section><section className="academy-content"><h2><FaTasks /> Tasks & projects</h2>{course.tasks.map((task) => <article className={task.completed ? "done" : ""} key={task.key}><span>{task.completed ? <FaCheckCircle /> : <FaLock />}</span><div><b>{task.title}</b><small>Submit your work, then mark complete.</small></div>{!task.completed && <button onClick={() => complete("task", task.key)}>Mark complete</button>}</article>)}<form className="academy-submission" onSubmit={submitWork}><input placeholder="Task or project name" value={work.title} onChange={(event) => setWork({ ...work, title: event.target.value })} required /><input placeholder="Work link (optional)" value={work.workLink} onChange={(event) => setWork({ ...work, workLink: event.target.value })} /><textarea placeholder="Explain your work (optional)" value={work.notes} onChange={(event) => setWork({ ...work, notes: event.target.value })} /><button disabled={submitting}>Submit for tutor review</button></form></section><section className="academy-content"><h2>Quizzes</h2>{course.quizzes.map((quiz) => <article className={quiz.completed ? "done" : ""} key={quiz.key}><span>{quiz.completed ? <FaCheckCircle /> : <FaLock />}</span><div><b>{quiz.title}</b><small>Review with your tutor, then mark complete.</small></div>{!quiz.completed && <button onClick={() => complete("quiz", quiz.key)}>Mark complete</button>}</article>)}</section>{enrollment.status === "completed" && <div className="academy-complete"><FaCheckCircle /> Course completed—great work!</div>}</section></>);
}

export default LearningAcademy;
