import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Contact() {
  return (
    <>
      <Navbar />

      <section id="contact" className="section-dark">

        <div className="container">

          <div className="contact-box text-center">

            <h2 className="section-title">
              Contact Us
            </h2>

            <p className="contact-item">
              📧 support@skillswap.com
            </p>

            <p className="contact-item">
              📞 +91 98765 43210
            </p>

            <p className="contact-item">
              📍 Chennai, Tamil Nadu, India
            </p>

            <button className="contact-btn">
              Contact Admin
            </button>

          </div>

        </div>

      </section>

      <Footer />
    </>
  );
}

export default Contact;