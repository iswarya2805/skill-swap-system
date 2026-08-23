import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  FaLightbulb,
  FaUsers,
  FaHeart,
  FaGlobe,
  FaArrowRight
} from "react-icons/fa";
import "./aboutUs.css";

function AboutUs() {
  return (
    <>
      <div className="about-page">

        <Navbar />

        <div className="about-container">

          {/* Hero Section */}
          <section className="about-hero">

            <p className="about-small-title">
              OUR STORY
            </p>

            <h1>
              Everyone has a skill
              <br />
              worth <span>sharing.</span>
            </h1>

            <p className="about-hero-text">
              SkillSwap was created with a simple idea — learning should
              not always depend on classrooms, courses, or expensive
              resources. Sometimes, the best person to teach you something
              is someone who is learning something from you too.
            </p>

          </section>


          {/* Story Section */}
          <section className="about-story">

            <div className="story-content">

              <span className="story-label">
                HOW IT STARTED
              </span>

              <h2>
                What if learning
                <br />
                could be a two-way journey?
              </h2>

              <p>
                We noticed that people often have valuable knowledge but
                don't always get the opportunity to share it. At the same
                time, there are countless people searching for someone who
                can teach them exactly what they want to learn.
              </p>

              <p>
                That's where SkillSwap comes in. We created a space where
                these two people can find each other, exchange knowledge,
                and build something meaningful together.
              </p>

              <p>
                Whether you're a developer wanting to learn design, a
                designer interested in photography, or simply someone
                curious about a new skill, SkillSwap gives you a place to
                start.
              </p>

            </div>

            <div className="story-box">

              <FaLightbulb />

              <h3>
                One Skill.
                <br />
                One Connection.
                <br />
                Endless Possibilities.
              </h3>

              <p>
                Great learning experiences often begin with a simple
                conversation.
              </p>

            </div>

          </section>


          {/* What We Believe */}
          <section className="belief-section">

            <div className="section-heading">

              <span>WHAT WE BELIEVE</span>

              <h2>
                Learning is better
                <br />
                when people do it together.
              </h2>

            </div>


            <div className="belief-grid">

              <div className="belief-card">

                <FaUsers />

                <h3>People First</h3>

                <p>
                  Behind every skill is a person with experiences,
                  ideas, and knowledge worth discovering.
                </p>

              </div>


              <div className="belief-card">

                <FaHeart />

                <h3>Knowledge Has Value</h3>

                <p>
                  You don't need to be an expert in everything. What
                  you already know can be incredibly useful to someone
                  else.
                </p>

              </div>


              <div className="belief-card">

                <FaGlobe />

                <h3>Learning Without Limits</h3>

                <p>
                  Skills shouldn't be limited by location, background,
                  or traditional learning environments.
                </p>

              </div>

            </div>

          </section>


          {/* Vision */}
          <section className="about-vision">

            <div className="vision-content">

              <span>
                OUR VISION
              </span>

              <h2>
                A community where
                <br />
                knowledge keeps moving.
              </h2>

              <p>
                We imagine a world where people don't just collect
                knowledge — they pass it forward. Every person can be
                both a learner and a teacher, creating a continuous
                cycle of sharing and growth.
              </p>

              <p>
                SkillSwap is our step toward building that community.
              </p>

            </div>

            <div className="vision-arrow">
              <FaArrowRight />
            </div>

          </section>


          {/* Final Message */}
          <section className="about-final">

            <h2>
              Your next skill could start
              <br />
              with your next conversation.
            </h2>

            <p>
              Find someone who knows what you want to learn.
              <br />
              Share something you know in return.
            </p>

          </section>

        </div>

      </div>

      <Footer />
    </>
  );
}

export default AboutUs;