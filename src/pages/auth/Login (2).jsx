import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  WalletCards,
  ShieldCheck,
  Sparkles,
  Check,
} from "lucide-react";

import { loginUser } from "../../services/authService";

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // ==========================================
  // HANDLE LOGIN
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!formData.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!formData.password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      // ==========================================
      // LOGIN API
      // FIX:
      // Pass rememberMe to authService so the
      // token is stored correctly.
      // ==========================================

      const data = await loginUser(
        {
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        },
        rememberMe
      );

      console.log("LOGIN RESPONSE:", data);

      if (!data || !data.success) {
        setError(data?.message || "Login failed.");
        return;
      }

      if (!data.token) {
        setError(
          "Login succeeded, but the server did not return a token."
        );
        return;
      }

      // ==========================================
      // LOGIN SUCCESS
      // Token is already saved by authService.
      // ==========================================

      console.log("LOGIN SUCCESS");
      console.log("Token returned:", !!data.token);
      console.log("User:", data.user);

      // ==========================================
      // VERIFY TOKEN WAS SAVED
      // ==========================================

      const savedLocalToken =
        localStorage.getItem("finova_token");

      const savedSessionToken =
        sessionStorage.getItem("finova_token");

      console.log(
        "Final token check:",
        !!savedLocalToken || !!savedSessionToken
      );

      console.log(
        "Token location:",
        savedLocalToken
          ? "localStorage"
          : savedSessionToken
          ? "sessionStorage"
          : "NOT FOUND"
      );

      // ==========================================
      // GO TO DASHBOARD
      // ==========================================

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err) {
      console.error("Login error:", err);

      const serverMessage =
        err?.response?.data?.message;

      if (serverMessage) {
        setError(serverMessage);
      } else if (err?.request) {
        setError(
          "Unable to connect to the server. Please make sure the Finova backend is running."
        );
      } else {
        setError(
          err?.message ||
          "Login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="finova-login-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .finova-login-page {
          min-height: 100vh;
          display: flex;
          background: #f7f8fc;
          color: #171923;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        /* ==========================================
           LEFT VISUAL
        ========================================== */

        .login-visual {
          width: 48%;
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          padding: 42px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;

          background:
            radial-gradient(
              circle at 85% 20%,
              rgba(124, 92, 255, 0.2),
              transparent 28%
            ),
            linear-gradient(
              145deg,
              #111827 0%,
              #171d2f 50%,
              #252b43 100%
            );
        }

        .login-visual::before {
          content: "";
          position: absolute;
          width: 430px;
          height: 430px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.06);
          right: -130px;
          bottom: -120px;
        }

        .login-visual::after {
          content: "";
          position: absolute;
          width: 230px;
          height: 230px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.06);
          right: 80px;
          bottom: 50px;
        }

        .login-brand {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 11px;
          color: white;
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .login-brand-icon {
          width: 42px;
          height: 42px;
          border-radius: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.13);
          backdrop-filter: blur(10px);
        }

        .login-visual-content {
          position: relative;
          z-index: 2;
          max-width: 510px;
        }

        .login-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 13px;
          border-radius: 999px;
          color: #ddd8ff;
          background: rgba(124, 92, 255, 0.14);
          border: 1px solid rgba(171, 155, 255, 0.18);
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 22px;
        }

        .login-visual-content h1 {
          margin: 0;
          color: white;
          font-size: clamp(37px, 4vw, 58px);
          line-height: 1.04;
          letter-spacing: -2.7px;
        }

        .login-visual-content h1 span {
          color: #a99aff;
        }

        .login-visual-content > p {
          margin: 21px 0 0;
          max-width: 465px;
          color: #aeb5c8;
          font-size: 16px;
          line-height: 1.7;
        }

        .feature-list {
          margin-top: 32px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 11px;
          color: #d6d9e3;
          font-size: 13px;
        }

        .feature-check {
          width: 25px;
          height: 25px;
          flex: 0 0 25px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: rgba(124, 92, 255, 0.15);
          color: #aaa0ff;
        }

        .login-footer {
          position: relative;
          z-index: 2;
          color: #7f879c;
          font-size: 12px;
        }

        /* ==========================================
           RIGHT SIDE
        ========================================== */

        .login-form-section {
          flex: 1;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px;
        }

        .login-container {
          width: 100%;
          max-width: 460px;
        }

        .mobile-login-brand {
          display: none;
        }

        .login-heading {
          margin-bottom: 25px;
        }

        .login-heading h2 {
          margin: 0;
          color: #171923;
          font-size: 31px;
          line-height: 1.2;
          letter-spacing: -1px;
        }

        .login-heading p {
          margin: 8px 0 0;
          color: #7b8191;
          font-size: 14px;
          line-height: 1.5;
        }

        .login-form {
          width: 100%;
        }

        .login-group {
          margin-bottom: 18px;
        }

        .login-label {
          display: block;
          margin-bottom: 8px;
          color: #303442;
          font-size: 13px;
          font-weight: 700;
        }

        .login-input-wrapper {
          position: relative;
        }

        .login-input-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          color: #9aa0ae;
          pointer-events: none;
        }

        .login-input {
          width: 100%;
          height: 50px;
          padding: 0 46px;
          border: 1px solid #e2e4eb;
          border-radius: 13px;
          outline: none;
          background: white;
          color: #171923;
          font-size: 14px;
          transition: 0.2s ease;
        }

        .login-input::placeholder {
          color: #a4a8b3;
        }

        .login-input:focus {
          border-color: #8068ee;
          box-shadow: 0 0 0 4px rgba(128, 104, 238, 0.09);
        }

        .login-input:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .login-password-toggle {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          padding: 4px;
          border: 0;
          background: transparent;
          color: #9298a6;
          cursor: pointer;
        }

        .login-password-toggle:hover {
          color: #5e6371;
        }

        .login-options {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin: 4px 0 20px;
        }

        .remember-me {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #777d8b;
          font-size: 11px;
          cursor: pointer;
        }

        .remember-me input {
          width: 15px;
          height: 15px;
          margin: 0;
          accent-color: #7961e9;
          cursor: pointer;
        }

        .forgot-password {
          color: #6952d0;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
        }

        .forgot-password:hover {
          text-decoration: underline;
        }

        .login-error {
          margin-bottom: 16px;
          padding: 11px 13px;
          border-radius: 10px;
          background: #fff0f0;
          border: 1px solid #ffd5d5;
          color: #c53d3d;
          font-size: 12px;
          font-weight: 600;
        }

        .login-submit {
          width: 100%;
          height: 52px;
          border: 0;
          border-radius: 13px;
          background: #171923;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .login-submit:hover {
          background: #292c38;
          transform: translateY(-1px);
        }

        .login-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .login-divider {
          display: flex;
          align-items: center;
          gap: 13px;
          margin: 22px 0;
          color: #a0a5b0;
          font-size: 11px;
        }

        .login-divider::before,
        .login-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #e5e6eb;
        }

        .register-text {
          text-align: center;
          color: #777d8b;
          font-size: 13px;
        }

        .register-text a {
          color: #6952d0;
          text-decoration: none;
          font-weight: 800;
        }

        .register-text a:hover {
          text-decoration: underline;
        }

        .login-security {
          margin-top: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          color: #9297a4;
          font-size: 11px;
        }

        @media (max-width: 900px) {
          .login-visual {
            display: none;
          }

          .login-form-section {
            background: #f7f8fc;
          }

          .mobile-login-brand {
            display: flex;
            align-items: center;
            gap: 9px;
            margin-bottom: 34px;
            color: #171923;
            font-size: 22px;
            font-weight: 800;
          }

          .mobile-login-brand-icon {
            width: 39px;
            height: 39px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: white;
            border: 1px solid #e5e6eb;
          }
        }

        @media (max-width: 500px) {
          .login-form-section {
            padding: 24px 18px;
          }

          .login-heading h2 {
            font-size: 28px;
          }

          .mobile-login-brand {
            margin-bottom: 28px;
          }
        }
      `}</style>

      {/* LEFT SIDE */}

      <section className="login-visual">
        <div className="login-brand">
          <div className="login-brand-icon">
            <WalletCards size={22} />
          </div>

          Finova
        </div>

        <div className="login-visual-content">
          <div className="login-badge">
            <Sparkles size={14} />
            Welcome back to Finova
          </div>

          <h1>
            Your money.
            <br />
            <span>Your control.</span>
          </h1>

          <p>
            Manage your finances smarter, understand your
            spending, and make better financial decisions with Finova.
          </p>

          <div className="feature-list">
            <div className="feature-item">
              <div className="feature-check">
                <Check size={15} />
              </div>
              Track your income and expenses
            </div>

            <div className="feature-item">
              <div className="feature-check">
                <Check size={15} />
              </div>
              Manage your monthly budgets
            </div>

            <div className="feature-item">
              <div className="feature-check">
                <Check size={15} />
              </div>
              Monitor your financial goals
            </div>

            <div className="feature-item">
              <div className="feature-check">
                <Check size={15} />
              </div>
              Get AI-powered financial insights
            </div>
          </div>
        </div>

        <div className="login-footer">
          © 2026 Finova · Smart Finance Platform
        </div>
      </section>

      {/* LOGIN FORM */}

      <section className="login-form-section">
        <div className="login-container">

          <div className="mobile-login-brand">
            <div className="mobile-login-brand-icon">
              <WalletCards size={20} />
            </div>

            Finova
          </div>

          <div className="login-heading">
            <h2>Welcome back</h2>

            <p>
              Sign in to continue managing your finances.
            </p>
          </div>

          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            {/* EMAIL */}

            <div className="login-group">
              <label className="login-label">
                Email address
              </label>

              <div className="login-input-wrapper">
                <Mail
                  className="login-input-icon"
                  size={18}
                />

                <input
                  className="login-input"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  disabled={loading}
                />
              </div>
            </div>

            {/* PASSWORD */}

            <div className="login-group">
              <label className="login-label">
                Password
              </label>

              <div className="login-input-wrapper">
                <Lock
                  className="login-input-icon"
                  size={18}
                />

                <input
                  className="login-input"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  disabled={loading}
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  disabled={loading}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* OPTIONS */}

            <div className="login-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) =>
                    setRememberMe(e.target.checked)
                  }
                  disabled={loading}
                />

                Remember me
              </label>

              <a
                href="#"
                className="forgot-password"
                onClick={(e) => e.preventDefault()}
              >
                Forgot password?
              </a>
            </div>

            {/* ERROR */}

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            {/* BUTTON */}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                <>Signing in...</>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="login-divider">
            OR
          </div>

          <div className="register-text">
            Don't have an account?{" "}
            <Link to="/register">
              Create account
            </Link>
          </div>

          <div className="login-security">
            <ShieldCheck size={14} />
            Your information is securely protected
          </div>

        </div>
      </section>
    </div>
  );
};

export default Login;