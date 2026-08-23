import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const faqs = [
  ["Is Skill Swap free?", "Yes. Users exchange skills instead of money."],
  ["Can I learn multiple skills?", "Yes. Send multiple swap requests and learn from different users."],
  ["How does SkillSwap work?", "Users offer skills they know and request skills they want to learn. They can connect with other users and exchange knowledge."],
  ["Do I need to be an expert to teach a skill?", "No. You can share any skill you are comfortable teaching, even if you are not a professional."],
  ["How do I find someone who can teach me a skill?", "Browse available users and search for the skill you want to learn. You can then send them a swap request."],
  ["How do I offer my skills?", "Complete your profile and add the skills you can teach. Other users can discover your profile and send you requests."],
  ["Can I reject a swap request?", "Yes. You can accept or reject incoming swap requests based on your preference."],
  ["Can I change my skills later?", "Yes. You can update your profile and modify your offered and wanted skills at any time."],
];

function FAQs() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <>
      <Navbar />
      <section id="faqs" className="section-dark">
        <div className="container">
          <div className="text-center mb-5"><h2 className="section-title">Frequently Asked Questions</h2></div>
          <div className="accordion" id="faq-accordion">
            {faqs.map(([question, answer], index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              return (
                <div className="accordion-item" key={question}>
                  <h2 className="accordion-header">
                    <button type="button" className={`accordion-button${isOpen ? "" : " collapsed"}`} aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpenIndex(isOpen ? null : index)}>
                      {question}
                    </button>
                  </h2>
                  <div id={panelId} className={`accordion-collapse collapse${isOpen ? " show" : ""}`}>
                    <div className="accordion-body">{answer}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export default FAQs;
