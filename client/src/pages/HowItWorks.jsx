import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./HowItWorks.css";

const steps = [
  ["Create your account", "Join SkillSwap free in a few seconds."],
  ["Complete your profile", "Tell the community about your goals and experience."],
  ["Add your skills", "Choose what you can teach and what you want to learn."],
  ["Discover members", "Browse people with complementary skills."],
  ["Request a skill swap", "Send a request to start learning together."],
  ["Learn and grow", "Share knowledge, practise, and achieve more."],
];

function HowItWorks() {
  return (
    <>
      <Navbar />

      <main className="how-page">
        <section className="how-hero">
          <span className="how-eyebrow">SIMPLE, SOCIAL, FREE</span>
          <h1>How SkillSwap Works</h1>
          <p>Start learning and sharing in six simple steps.</p>
        </section>

        <section className="how-timeline" aria-label="How SkillSwap works">
          {steps.map(([title, description], index) => (
            <article className="how-step" key={title} style={{ "--step-delay": `${index * 120}ms` }}>
              <div className="how-step-number">{String(index + 1).padStart(2, "0")}</div>
              <div className="how-step-copy">
                <h2>{title}</h2>
                <p>{description}</p>
              </div>
              <span className="how-step-arrow" aria-hidden="true">↓</span>
            </article>
          ))}
        </section>
      </main>

      <Footer />
    </>
  );
}

export default HowItWorks;
