import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import './Login.css'

function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      console.log(formData);
      const res = await API.post("/auth/login", formData);
      login(res.data.user, res.data.token);

      alert("Login Successful");

      navigate("/dashboard");

    } catch (error) {

      console.log(error);

      console.log(error.response);

      alert(error.response?.data?.message || "Login Failed");
    }
  };

  return (
  <div className="login-page">
  <Navbar />

  <div className="container login-container">

    <div className="container">

      <div className="row justify-content-center align-items-center">

        <div className="col-md-5 col-lg-4">

          <div className="card login-card  p-4">

            <h2 className="text-center mb-4 login-title">
              Login
            </h2>

            <form onSubmit={handleSubmit}>

              <div className="mb-3">
                <label className="form-label">Email</label>

                <input
                  type="email"
                  className="form-control login-input"
                  name="email"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label">Password</label>

                <input
                  type="password"
                  className="form-control login-input"
                  name="password"
                  onChange={handleChange}
                  required
                />
              </div>

              <button className="btn login-btn w-100">
                Login
              </button>

            </form>

            <p className="mt-4 text-center register-text">
              Don't have an account?
              <Link to="/register" className="register-link">
                Register
              </Link>
            </p>

          </div>

        </div>

      </div>

    </div>

  </div>

  <Footer />
</div>
  );
}

export default Login;