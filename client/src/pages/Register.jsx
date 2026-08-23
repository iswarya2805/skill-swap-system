import { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Register.css";
import { AuthContext } from "../context/AuthContext";

const passwordRequirements = [
  ["At least 10 characters", (password) => password.length >= 10],
  ["One uppercase letter", (password) => /[A-Z]/.test(password)],
  ["One lowercase letter", (password) => /[a-z]/.test(password)],
  ["One number", (password) => /\d/.test(password)],
  ["One special character", (password) => /[^A-Za-z0-9]/.test(password)],
];

function Register() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: "",
    role: "user",
    username: "",
    email: "",
    bio: "",
    expertise: "",
    isPaidTutor: false,
    password: "",
    confirmPassword: "",
  });

  const [formMessage, setFormMessage] = useState("");

  // Show / Hide Password States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormMessage("");

    if (
      !passwordRequirements.every(([, meetsRequirement]) =>
        meetsRequirement(formData.password)
      )
    ) {
      setFormMessage(
        "Please meet all password requirements before registering."
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setFormMessage(
        "Passwords do not match. Please enter the same password in both fields."
      );
      return;
    }

    try {
      const res = await API.post("/auth/register", formData);

      if (formData.role === "tutor") {
        navigate("/tutor/login", {
          state: {
            message: res.data.message,
          },
        });
        return;
      }

      // Save JWT token
      login(res.data.user, res.data.token);

      navigate("/complete-profile", {
        state: {
          name: res.data.user.name,
          email: res.data.user.email,
        },
      });
    } catch (error) {
      setFormMessage(
        error.response?.data?.message ||
          "Registration failed. Please try again."
      );
    }
  };

  return (
    <div className="login-page">
      <Navbar />

      <div className="container login-container">
        <div className="row justify-content-center align-items-center">
          <div className="col-md-5 col-lg-4">
            <div className="card login-card p-4">

              <h2 className="text-center mb-4 login-title">
                Register
              </h2>

              <form onSubmit={handleSubmit} autoComplete="off">

                {/* Register Role */}
                <fieldset className="account-role mb-3">
                  <legend className="form-label">
                    Register as
                  </legend>

                  <label>
                    <input
                      type="radio"
                      name="role"
                      value="user"
                      checked={formData.role === "user"}
                      onChange={handleChange}
                    />
                    User
                  </label>

                  <label>
                    <input
                      type="radio"
                      name="role"
                      value="tutor"
                      checked={formData.role === "tutor"}
                      onChange={handleChange}
                    />
                    Tutor
                  </label>
                </fieldset>

                {/* Name */}
                <div className="mb-3">
                  <label className="form-label">
                    Name
                  </label>

                  <input
                    type="text"
                    className="form-control login-input"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="off"
                    required
                  />
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="form-label">
                    Email
                  </label>

                  <input
                    type="email"
                    className="form-control login-input"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="off"
                    required
                  />
                </div>

                {/* Tutor Fields */}
                {formData.role === "tutor" && (
                  <>
                    {/* Tutor Username */}
                    <div className="mb-3">
                      <label className="form-label">
                        Tutor username
                      </label>

                      <input
                        type="text"
                        className="form-control login-input"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        autoComplete="username"
                        required
                      />
                    </div>

                    {/* Teaching Expertise */}
                    <div className="mb-3">
                      <label className="form-label">
                        Teaching expertise
                      </label>

                      <input
                        type="text"
                        className="form-control login-input"
                        name="expertise"
                        value={formData.expertise}
                        onChange={handleChange}
                        placeholder="e.g. React, UI/UX"
                        required
                      />
                    </div>

                    {/* Tutor Bio */}
                    <div className="mb-3">
                      <label className="form-label">
                        Tutor bio
                      </label>

                      <textarea
                        className="form-control login-input"
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        placeholder="Briefly describe your teaching experience"
                      />
                    </div>

                    {/* Paid Tutor */}
                    <fieldset className="account-role mb-3">
                      <legend className="form-label">
                        Will you offer paid courses?
                      </legend>

                      <label>
                        <input
                          type="radio"
                          name="isPaidTutor"
                          value="false"
                          checked={!formData.isPaidTutor}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              isPaidTutor: false,
                            })
                          }
                        />
                        No, free courses only
                      </label>

                      <label>
                        <input
                          type="radio"
                          name="isPaidTutor"
                          value="true"
                          checked={formData.isPaidTutor}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              isPaidTutor: true,
                            })
                          }
                        />
                        Yes, paid courses too
                      </label>
                    </fieldset>
                  </>
                )}

                {/* Password */}
                <div className="mb-4">
                  <label className="form-label">
                    Password
                  </label>

                  <div className="password-input-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-control login-input password-input"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      minLength="10"
                      required
                    />

                    <button
                      type="button"
                      className="show-password-btn"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {/* Password Requirements */}
                  <ul
                    className="password-requirements"
                    aria-label="Password requirements"
                  >
                    {passwordRequirements.map(
                      ([label, meetsRequirement]) => (
                        <li
                          key={label}
                          className={
                            meetsRequirement(formData.password)
                              ? "met"
                              : ""
                          }
                        >
                          <span aria-hidden="true">
                            {meetsRequirement(formData.password)
                              ? "✓"
                              : "○"}
                          </span>{" "}
                          {label}
                        </li>
                      )
                    )}
                  </ul>

                  {/* Confirm Password */}
                  <label className="form-label mt-3">
                    Confirm Password
                  </label>

                  <div className="password-input-wrapper">
                    <input
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      className="form-control login-input password-input"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                      minLength="10"
                      required
                    />

                    <button
                      type="button"
                      className="show-password-btn"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
                      }
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {/* Password Match Error */}
                  {formData.confirmPassword &&
                    formData.password !==
                      formData.confirmPassword && (
                      <small className="register-error">
                        Passwords do not match.
                      </small>
                    )}
                </div>

                {/* Form Error */}
                {formMessage && (
                  <p className="register-error">
                    {formMessage}
                  </p>
                )}

                {/* Register Button */}
                <button
                  type="submit"
                  className="btn login-btn w-100"
                >
                  Register
                </button>
              </form>

              {/* Login Link */}
              <p className="mt-4 text-center register-text">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="register-link"
                >
                  Login
                </Link>
              </p>

            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Register;