import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  WalletCards,
  XCircle,
} from "lucide-react";

import { registerUser } from "../../services/authService";

const Registration = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // --------------------------------------------------
  // PASSWORD STRENGTH
  // --------------------------------------------------

  const passwordStrength = useMemo(() => {
    const password = formData.password;

    if (!password) {
      return {
        score: 0,
        label: "",
        color: "",
      };
    }

    let score = 0;

    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) {
      return {
        score,
        label: "Weak password",
        color: "#ef4444",
      };
    }

    if (score <= 3) {
      return {
        score,
        label: "Good password",
        color: "#f59e0b",
      };
    }

    return {
      score,
      label: "Strong password",
      color: "#10b981",
    };
  }, [formData.password]);

  // --------------------------------------------------
  // PASSWORD REQUIREMENTS
  // --------------------------------------------------

  const passwordRequirements = [
    {
      label: "6+ characters",
      valid: formData.password.length >= 6,
    },
    {
      label: "Uppercase letter",
      valid: /[A-Z]/.test(formData.password),
    },
    {
      label: "Number",
      valid: /[0-9]/.test(formData.password),
    },
  ];

  // --------------------------------------------------
  // HANDLE INPUT
  // --------------------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // --------------------------------------------------
  // HANDLE SUBMIT
  // --------------------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();

    // Basic validation
    if (!fullName || !email || !formData.password || !formData.confirmPassword) {
      setError("Please complete all required fields.");
      return;
    }

    if (fullName.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!/[A-Z]/.test(formData.password)) {
      setError("Password should contain at least one uppercase letter.");
      return;
    }

    if (!/[0-9]/.test(formData.password)) {
      setError("Password should contain at least one number.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setError("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);

      const data = await registerUser({
        name: fullName,
        email,
        password: formData.password,
        currency: "INR",
        monthlyIncome: 0,
      });

      if (!data?.success) {
        setError(data?.message || "Registration failed. Please try again.");
        return;
      }

      // Save authentication token
      if (data.token) {
        localStorage.setItem("finova_token", data.token);
      }

      // Save registered user
      if (data.user) {
        localStorage.setItem(
          "finova_user",
          JSON.stringify(data.user)
        );
      }

      // Mark profile as incomplete.
      // ProfileSetup will update this after the user completes onboarding.
      localStorage.setItem("profileCompleted", "false");

      // ------------------------------------------------
      // IMPORTANT:
      // Register → Profile Setup → Dashboard
      // ------------------------------------------------

      navigate("/profile-setup", {
        replace: true,
      });
    } catch (err) {
      console.error("Registration error:", err);

      const serverMessage = err?.response?.data?.message;

      if (serverMessage) {
        setError(serverMessage);
      } else if (err?.request) {
        setError(
          "Unable to connect to Finova server. Please make sure the backend is running."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .finova-register {
          min-height: 100vh;
          display: flex;
          background: #f6f7fb;
          color: #171923;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
          overflow: hidden;
        }

        /* ============================================
           LEFT VISUAL PANEL
        ============================================ */

        .finova-register-left {
          position: relative;
          width: 48%;
          min-height: 100vh;
          padding: 38px 44px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          background:
            radial-gradient(
              circle at 80% 18%,
              rgba(113, 91, 255, 0.35),
              transparent 25%
            ),
            radial-gradient(
              circle at 15% 90%,
              rgba(0, 209, 255, 0.14),
              transparent 28%
            ),
            linear-gradient(
              145deg,
              #111522 0%,
              #171c2f 50%,
              #202640 100%
            );
        }

        .finova-register-left::before {
          content: "";
          position: absolute;
          width: 520px;
          height: 520px;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 50%;
          right: -220px;
          bottom: -210px;
        }

        .finova-register-left::after {
          content: "";
          position: absolute;
          width: 290px;
          height: 290px;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 50%;
          right: 45px;
          bottom: 55px;
        }

        .floating-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(1px);
          pointer-events: none;
        }

        .orb-one {
          width: 14px;
          height: 14px;
          top: 28%;
          right: 18%;
          background: #8c7bff;
          box-shadow: 0 0 30px rgba(140,123,255,0.8);
          animation: floatOne 4s ease-in-out infinite;
        }

        .orb-two {
          width: 8px;
          height: 8px;
          top: 40%;
          right: 30%;
          background: #65e5ff;
          box-shadow: 0 0 25px rgba(101,229,255,0.8);
          animation: floatTwo 5s ease-in-out infinite;
        }

        @keyframes floatOne {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-18px);
          }
        }

        @keyframes floatTwo {
          0%, 100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(10px, -15px);
          }
        }

        .finova-brand {
          position: relative;
          z-index: 3;
          display: flex;
          align-items: center;
          gap: 11px;
          color: #ffffff;
          font-size: 25px;
          font-weight: 850;
          letter-spacing: -0.8px;
        }

        .finova-brand-icon {
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          color: #ffffff;
          background: linear-gradient(
            135deg,
            rgba(125,108,255,0.35),
            rgba(255,255,255,0.09)
          );
          border: 1px solid rgba(255,255,255,0.15);
          box-shadow: 0 10px 35px rgba(0,0,0,0.2);
          backdrop-filter: blur(15px);
        }

        .visual-content {
          position: relative;
          z-index: 3;
          max-width: 530px;
          margin-top: -20px;
        }

        .visual-badge {
          width: fit-content;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 13px;
          margin-bottom: 22px;
          border-radius: 999px;
          color: #ddd8ff;
          background: rgba(123,103,255,0.13);
          border: 1px solid rgba(174,160,255,0.2);
          font-size: 12px;
          font-weight: 750;
        }

        .visual-content h1 {
          margin: 0;
          color: white;
          font-size: clamp(42px, 4.6vw, 64px);
          line-height: 1.02;
          letter-spacing: -3.4px;
          font-weight: 850;
        }

        .gradient-text {
          background: linear-gradient(
            90deg,
            #b8adff,
            #8b7cff,
            #75dfff
          );
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .visual-description {
          max-width: 490px;
          margin: 23px 0 0;
          color: #adb5c9;
          font-size: 15px;
          line-height: 1.75;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 32px;
        }

        .feature-card {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 55px;
          padding: 11px 12px;
          border-radius: 14px;
          background: rgba(255,255,255,0.045);
          border: 1px solid rgba(255,255,255,0.07);
          color: #dce0ea;
          font-size: 12px;
          line-height: 1.4;
          backdrop-filter: blur(10px);
        }

        .feature-icon {
          width: 27px;
          height: 27px;
          flex: 0 0 27px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          color: #afa4ff;
          background: rgba(124,105,255,0.15);
        }

        .visual-footer {
          position: relative;
          z-index: 3;
          color: #737d94;
          font-size: 11px;
        }

        /* ============================================
           RIGHT FORM
        ============================================ */

        .finova-register-right {
          width: 52%;
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 38px;
          background:
            radial-gradient(
              circle at 80% 10%,
              rgba(122, 103, 255, 0.05),
              transparent 25%
            ),
            #f7f8fc;
          overflow-y: auto;
        }

        .register-box {
          width: 100%;
          max-width: 470px;
        }

        .mobile-brand {
          display: none;
        }

        .form-header {
          margin-bottom: 27px;
        }

        .form-header h2 {
          margin: 0;
          font-size: 32px;
          line-height: 1.15;
          font-weight: 850;
          letter-spacing: -1.3px;
          color: #171923;
        }

        .form-header p {
          margin: 9px 0 0;
          color: #7d8391;
          font-size: 13px;
          line-height: 1.6;
        }

        /* ============================================
           FORM
        ============================================ */

        .register-form {
          width: 100%;
        }

        .field-group {
          margin-bottom: 16px;
        }

        .field-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
          color: #343845;
          font-size: 12px;
          font-weight: 750;
        }

        .field-required {
          color: #a0a5b1;
          font-size: 10px;
          font-weight: 500;
        }

        .input-wrapper {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          color: #a0a5b1;
          pointer-events: none;
        }

        .register-input {
          width: 100%;
          height: 52px;
          padding: 0 46px;
          border: 1px solid #e1e4eb;
          border-radius: 14px;
          outline: none;
          background: rgba(255,255,255,0.95);
          color: #171923;
          font-size: 13px;
          font-family: inherit;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease,
            transform 0.2s ease;
        }

        .register-input:hover {
          border-color: #d2d5df;
        }

        .register-input:focus {
          border-color: #7965ee;
          box-shadow:
            0 0 0 4px rgba(121,101,238,0.09),
            0 7px 25px rgba(37,33,80,0.05);
        }

        .register-input::placeholder {
          color: #b0b4be;
        }

        .register-input:disabled {
          background: #f3f4f7;
          cursor: not-allowed;
        }

        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #999fac;
          cursor: pointer;
        }

        .password-toggle:hover {
          color: #6253ca;
          background: #f1efff;
        }

        /* ============================================
           PASSWORD STRENGTH
        ============================================ */

        .password-strength {
          margin-top: 9px;
        }

        .strength-bars {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 4px;
        }

        .strength-bar {
          height: 3px;
          border-radius: 99px;
          background: #e8e9ee;
          transition: 0.25s ease;
        }

        .strength-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 6px;
          font-size: 10px;
          color: #9ca1ad;
        }

        .password-rules {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 7px;
        }

        .password-rule {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: #9ca1ad;
          font-size: 9px;
        }

        .password-rule.valid {
          color: #10a778;
        }

        /* ============================================
           MATCH STATUS
        ============================================ */

        .match-status {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 6px;
          font-size: 10px;
        }

        .match-success {
          color: #0ca678;
        }

        .match-error {
          color: #ef4444;
        }

        /* ============================================
           TERMS
        ============================================ */

        .terms-wrapper {
          margin: 7px 0 17px;
        }

        .terms-label {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          cursor: pointer;
          color: #777d8c;
          font-size: 10.5px;
          line-height: 1.6;
        }

        .terms-checkbox {
          appearance: none;
          width: 17px;
          height: 17px;
          flex: 0 0 17px;
          margin: 1px 0 0;
          border: 1.5px solid #d4d7df;
          border-radius: 5px;
          background: white;
          cursor: pointer;
          position: relative;
        }

        .terms-checkbox:checked {
          border-color: #725de5;
          background: #725de5;
        }

        .terms-checkbox:checked::after {
          content: "✓";
          position: absolute;
          left: 3px;
          top: -1px;
          color: white;
          font-size: 12px;
          font-weight: 800;
        }

        .terms-label a {
          color: #6753cf;
          font-weight: 750;
          text-decoration: none;
        }

        .terms-label a:hover {
          text-decoration: underline;
        }

        /* ============================================
           ERROR
        ============================================ */

        .error-box {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 15px;
          padding: 11px 12px;
          border: 1px solid #ffd6d6;
          border-radius: 11px;
          background: #fff3f3;
          color: #c73d3d;
          font-size: 11px;
          line-height: 1.5;
          font-weight: 650;
        }

        /* ============================================
           SUBMIT BUTTON
        ============================================ */

        .submit-button {
          position: relative;
          width: 100%;
          height: 53px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: 0;
          border-radius: 14px;
          background:
            linear-gradient(
              135deg,
              #191b28,
              #272a3a
            );
          color: white;
          font-size: 13px;
          font-weight: 800;
          font-family: inherit;
          cursor: pointer;
          overflow: hidden;
          box-shadow:
            0 12px 25px rgba(27,29,43,0.15);
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .submit-button::before {
          content: "";
          position: absolute;
          inset: 0;
          background:
            linear-gradient(
              110deg,
              transparent 20%,
              rgba(255,255,255,0.08) 50%,
              transparent 80%
            );
          transform: translateX(-100%);
          transition: transform 0.5s ease;
        }

        .submit-button:hover::before {
          transform: translateX(100%);
        }

        .submit-button:hover {
          transform: translateY(-2px);
          box-shadow:
            0 16px 32px rgba(27,29,43,0.2);
        }

        .submit-button:active {
          transform: translateY(0);
        }

        .submit-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.75s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* ============================================
           BOTTOM
        ============================================ */

        .login-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 21px 0;
          color: #a2a6b1;
          font-size: 9px;
          font-weight: 650;
          letter-spacing: 0.5px;
        }

        .login-divider::before,
        .login-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #e5e6eb;
        }

        .login-text {
          text-align: center;
          color: #7b808d;
          font-size: 12px;
        }

        .login-text a {
          color: #6250cb;
          text-decoration: none;
          font-weight: 800;
        }

        .login-text a:hover {
          text-decoration: underline;
        }

        .security-note {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          margin-top: 21px;
          color: #9a9fab;
          font-size: 9px;
        }

        /* ============================================
           MOBILE
        ============================================ */

        @media (max-width: 950px) {
          .finova-register-left {
            display: none;
          }

          .finova-register-right {
            width: 100%;
            padding: 35px 24px;
          }

          .mobile-brand {
            display: flex;
            align-items: center;
            gap: 9px;
            margin-bottom: 34px;
            color: #171923;
            font-size: 23px;
            font-weight: 850;
            letter-spacing: -0.7px;
          }

          .mobile-brand-icon {
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            color: #6250cb;
            background: #efedff;
          }

          .register-box {
            max-width: 500px;
          }
        }

        @media (max-width: 520px) {
          .finova-register-right {
            padding: 25px 17px;
          }

          .mobile-brand {
            margin-bottom: 28px;
          }

          .form-header h2 {
            font-size: 28px;
          }

          .feature-grid {
            grid-template-columns: 1fr;
          }

          .password-rules {
            gap: 5px;
          }

          .terms-label {
            font-size: 10px;
          }
        }
      `}</style>

      <main className="finova-register">

        {/* =====================================================
            LEFT SIDE
        ===================================================== */}

        <section className="finova-register-left">

          <div className="floating-orb orb-one" />
          <div className="floating-orb orb-two" />

          {/* Brand */}
          <div className="finova-brand">
            <div className="finova-brand-icon">
              <WalletCards size={22} />
            </div>

            Finova
          </div>

          {/* Main Content */}
          <div className="visual-content">

            <div className="visual-badge">
              <Sparkles size={14} />
              Smart finance starts here
            </div>

            <h1>
              Take control of
              <br />
              your <span className="gradient-text">money.</span>
            </h1>

            <p className="visual-description">
              Create your Finova account and get one simple place
              to understand your spending, manage your budget,
              build better habits, and work toward your financial goals.
            </p>

            <div className="feature-grid">

              <div className="feature-card">
                <div className="feature-icon">
                  <Check size={15} />
                </div>
                Track income & expenses
              </div>

              <div className="feature-card">
                <div className="feature-icon">
                  <Check size={15} />
                </div>
                Plan smarter budgets
              </div>

              <div className="feature-card">
                <div className="feature-icon">
                  <Check size={15} />
                </div>
                Monitor financial goals
              </div>

              <div className="feature-card">
                <div className="feature-icon">
                  <Sparkles size={14} />
                </div>
                AI-powered insights
              </div>

            </div>

          </div>

          <div className="visual-footer">
            © 2026 Finova · Smart Finance Platform
          </div>

        </section>

        {/* =====================================================
            RIGHT SIDE
        ===================================================== */}

        <section className="finova-register-right">

          <div className="register-box">

            {/* Mobile Brand */}
            <div className="mobile-brand">
              <div className="mobile-brand-icon">
                <WalletCards size={20} />
              </div>

              Finova
            </div>

            {/* Header */}
            <div className="form-header">
              <h2>Create your account</h2>

              <p>
                Start your financial journey with Finova.
                Your profile will be completed next.
              </p>
            </div>

            <form
              className="register-form"
              onSubmit={handleSubmit}
              noValidate
            >

              {/* =================================================
                  FULL NAME
              ================================================= */}

              <div className="field-group">

                <label className="field-label">
                  <span>Full name</span>
                  <span className="field-required">Required</span>
                </label>

                <div className="input-wrapper">

                  <User
                    className="input-icon"
                    size={18}
                  />

                  <input
                    className="register-input"
                    type="text"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    autoComplete="name"
                    disabled={loading}
                    maxLength={80}
                  />

                </div>

              </div>

              {/* =================================================
                  EMAIL
              ================================================= */}

              <div className="field-group">

                <label className="field-label">
                  <span>Email address</span>
                  <span className="field-required">Required</span>
                </label>

                <div className="input-wrapper">

                  <Mail
                    className="input-icon"
                    size={18}
                  />

                  <input
                    className="register-input"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    disabled={loading}
                    maxLength={120}
                  />

                </div>

              </div>

              {/* =================================================
                  PASSWORD
              ================================================= */}

              <div className="field-group">

                <label className="field-label">
                  <span>Password</span>
                  <span className="field-required">Required</span>
                </label>

                <div className="input-wrapper">

                  <Lock
                    className="input-icon"
                    size={18}
                  />

                  <input
                    className="register-input"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="password-toggle"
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
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>

                {/* Password strength */}
                {formData.password && (
                  <div className="password-strength">

                    <div className="strength-bars">
                      {[1, 2, 3, 4, 5].map((bar) => (
                        <div
                          key={bar}
                          className="strength-bar"
                          style={{
                            background:
                              bar <= passwordStrength.score
                                ? passwordStrength.color
                                : "#e8e9ee",
                          }}
                        />
                      ))}
                    </div>

                    <div className="strength-info">
                      <span>
                        {passwordStrength.label}
                      </span>

                      <span>
                        {formData.password.length} characters
                      </span>
                    </div>

                    <div className="password-rules">

                      {passwordRequirements.map((rule) => (
                        <span
                          key={rule.label}
                          className={`password-rule ${
                            rule.valid ? "valid" : ""
                          }`}
                        >
                          {rule.valid ? (
                            <CheckCircle2 size={11} />
                          ) : (
                            <XCircle size={11} />
                          )}

                          {rule.label}
                        </span>
                      ))}

                    </div>

                  </div>
                )}

              </div>

              {/* =================================================
                  CONFIRM PASSWORD
              ================================================= */}

              <div className="field-group">

                <label className="field-label">
                  <span>Confirm password</span>
                  <span className="field-required">Required</span>
                </label>

                <div className="input-wrapper">

                  <Lock
                    className="input-icon"
                    size={18}
                  />

                  <input
                    className="register-input"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(
                        (prev) => !prev
                      )
                    }
                    disabled={loading}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>

                {formData.confirmPassword && (
                  <div
                    className={`match-status ${
                      formData.password ===
                      formData.confirmPassword
                        ? "match-success"
                        : "match-error"
                    }`}
                  >
                    {formData.password ===
                    formData.confirmPassword ? (
                      <>
                        <CheckCircle2 size={12} />
                        Passwords match
                      </>
                    ) : (
                      <>
                        <XCircle size={12} />
                        Passwords do not match
                      </>
                    )}
                  </div>
                )}

              </div>

              {/* =================================================
                  TERMS
              ================================================= */}

              <div className="terms-wrapper">

                <label className="terms-label">

                  <input
                    className="terms-checkbox"
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) =>
                      setAgreeTerms(e.target.checked)
                    }
                    disabled={loading}
                  />

                  <span>
                    I agree to the{" "}
                    <a
                      href="#terms"
                      onClick={(e) => e.preventDefault()}
                    >
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a
                      href="#privacy"
                      onClick={(e) => e.preventDefault()}
                    >
                      Privacy Policy
                    </a>
                    .
                  </span>

                </label>

              </div>

              {/* =================================================
                  ERROR
              ================================================= */}

              {error && (
                <div className="error-box">
                  <XCircle
                    size={15}
                    style={{ flexShrink: 0, marginTop: 1 }}
                  />

                  <span>{error}</span>
                </div>
              )}

              {/* =================================================
                  SUBMIT
              ================================================= */}

              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span className="spinner" />
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={17} />
                  </>
                )}

              </button>

            </form>

            {/* =================================================
                LOGIN
            ================================================= */}

            <div className="login-divider">
              OR
            </div>

            <div className="login-text">
              Already have an account?{" "}
              <Link to="/login">
                Sign in
              </Link>
            </div>

            {/* =================================================
                SECURITY
            ================================================= */}

            <div className="security-note">
              <ShieldCheck size={13} />
              Your account information is protected
            </div>

          </div>

        </section>

      </main>
    </>
  );
};

export default Registration;