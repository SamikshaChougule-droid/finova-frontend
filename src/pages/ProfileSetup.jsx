import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  BriefcaseBusiness,
  Wallet,
  Receipt,
  PiggyBank,
  Target,
  CalendarDays,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  IndianRupee,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import api from "../api/axios";

const ProfileSetup = () => {
  const navigate = useNavigate();

  // =========================================================
  // FORM
  // =========================================================

  const [form, setForm] = useState({
    fullName: "",
    occupation: "",
    monthlyIncome: "",
    monthlyExpenses: "",
    monthlyBudget: "",
    goalName: "",
    savingsTarget: "",
    targetDate: "",
  });

  // =========================================================
  // UI STATE
  // =========================================================

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================================================
  // CALCULATED VALUES
  // =========================================================

  const calculations = useMemo(() => {
    const income = Number(form.monthlyIncome) || 0;
    const expenses = Number(form.monthlyExpenses) || 0;
    const budget = Number(form.monthlyBudget) || 0;

    const availableMoney = income - expenses;

    let savingsPercentage = 0;

    if (income > 0) {
      savingsPercentage = Math.round(
        (Math.max(availableMoney, 0) / income) * 100
      );
    }

    return {
      income,
      expenses,
      budget,
      availableMoney,
      savingsPercentage,
    };
  }, [
    form.monthlyIncome,
    form.monthlyExpenses,
    form.monthlyBudget,
  ]);

  // =========================================================
  // HANDLE INPUT
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // =========================================================
  // GET TOKEN
  // =========================================================

  const getToken = () => {
    return (
      localStorage.getItem("finova_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken") ||
      sessionStorage.getItem("finova_token") ||
      sessionStorage.getItem("token") ||
      sessionStorage.getItem("accessToken") ||
      sessionStorage.getItem("authToken")
    );
  };

  // =========================================================
  // VALIDATION
  // =========================================================

  const validateForm = () => {
    const fullName = form.fullName.trim();
    const occupation = form.occupation.trim();

    const income = Number(form.monthlyIncome);
    const expenses = Number(form.monthlyExpenses);
    const budget = Number(form.monthlyBudget);

    // -------------------------------------------------------
    // NAME
    // -------------------------------------------------------

    if (!fullName) {
      setError("Please enter your full name.");
      return false;
    }

    if (fullName.length < 2) {
      setError("Please enter a valid full name.");
      return false;
    }

    // -------------------------------------------------------
    // OCCUPATION
    // -------------------------------------------------------

    if (!occupation) {
      setError("Please enter your occupation.");
      return false;
    }

    // -------------------------------------------------------
    // INCOME
    // -------------------------------------------------------

    if (
      form.monthlyIncome === "" ||
      !Number.isFinite(income) ||
      income < 0
    ) {
      setError("Please enter a valid monthly income.");
      return false;
    }

    if (income <= 0) {
      setError("Monthly income must be greater than ₹0.");
      return false;
    }

    // -------------------------------------------------------
    // EXPENSES
    // -------------------------------------------------------

    if (
      form.monthlyExpenses === "" ||
      !Number.isFinite(expenses) ||
      expenses < 0
    ) {
      setError("Please enter a valid monthly expense amount.");
      return false;
    }

    // -------------------------------------------------------
    // BUDGET
    // -------------------------------------------------------

    if (
      form.monthlyBudget === "" ||
      !Number.isFinite(budget) ||
      budget < 0
    ) {
      setError("Please enter a valid monthly budget.");
      return false;
    }

    // -------------------------------------------------------
    // BUDGET SHOULD NOT EXCEED INCOME
    // -------------------------------------------------------

    if (budget > income) {
      setError(
        "Your monthly budget cannot be greater than your monthly income."
      );
      return false;
    }

    // -------------------------------------------------------
    // EXPENSES WARNING
    // -------------------------------------------------------

    if (expenses > income) {
      setError(
        "Your monthly expenses cannot be greater than your monthly income."
      );
      return false;
    }

    // -------------------------------------------------------
    // GOAL
    // -------------------------------------------------------

    const hasGoalName = form.goalName.trim() !== "";
    const hasSavingsTarget = form.savingsTarget !== "";
    const hasTargetDate = form.targetDate !== "";

    if (hasGoalName || hasSavingsTarget || hasTargetDate) {
      if (!hasGoalName) {
        setError("Please enter a goal name.");
        return false;
      }

      if (
        !hasSavingsTarget ||
        !Number.isFinite(Number(form.savingsTarget)) ||
        Number(form.savingsTarget) < 0
      ) {
        setError("Please enter a valid savings target.");
        return false;
      }

      if (!hasTargetDate) {
        setError("Please select a target date for your goal.");
        return false;
      }

      const selectedDate = new Date(form.targetDate);
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        setError("Goal target date cannot be in the past.");
        return false;
      }
    }

    return true;
  };

  // =========================================================
  // CREATE PROFILE PAYLOAD
  // =========================================================

  const createProfilePayload = () => {
    const income = Number(form.monthlyIncome) || 0;
    const expenses = Number(form.monthlyExpenses) || 0;
    const budget = Number(form.monthlyBudget) || 0;

    const availableMoney = Math.max(income - expenses, 0);

    const savingsPercentage =
      income > 0
        ? Math.min(
            100,
            Math.round((availableMoney / income) * 100)
          )
        : 0;

    // -------------------------------------------------------
    // GOAL
    // -------------------------------------------------------

    const goals = [];

    if (form.goalName.trim()) {
      goals.push({
        name: form.goalName.trim(),
        type: "Savings",
        targetAmount: Number(form.savingsTarget) || 0,
        currentAmount: 0,
        targetDate: form.targetDate || null,
        priority: "Medium",
      });
    }

    // -------------------------------------------------------
    // PROFILE PAYLOAD
    // -------------------------------------------------------

    return {
      // =====================================================
      // PERSONAL
      // =====================================================

      fullName: form.fullName.trim(),

      dateOfBirth: null,

      gender: "",

      city: "",

      country: "India",

      occupation: form.occupation.trim(),

      // =====================================================
      // INCOME
      // =====================================================

      monthlyIncome: income,

      incomeType: "Other",

      incomeFrequency: "Monthly",

      additionalIncome: 0,

      // =====================================================
      // EXPENSES
      // =====================================================
      //
      // The current backend already expects an expenses object.
      // Because onboarding asks only for TOTAL expenses,
      // the total is temporarily stored in "other".
      //
      // Detailed categories can later be populated from
      // Transactions/Budget.
      // =====================================================

      expenses: {
        housing: 0,
        food: 0,
        transportation: 0,
        education: 0,
        shopping: 0,
        bills: 0,
        entertainment: 0,
        healthcare: 0,
        other: expenses,
      },

      // =====================================================
      // BUDGET
      // =====================================================

      monthlyBudget: budget,

      savingsTarget: Number(form.savingsTarget) || 0,

      emergencyFundTarget: 0,

      savingsPercentage,

      // =====================================================
      // GOALS
      // =====================================================

      goals,

      // =====================================================
      // PREFERENCES
      // =====================================================

      currency: "INR",

      notifications: true,

      budgetAlerts: true,

      goalReminders: true,

      aiAdvice: true,

      // =====================================================
      // PROFILE STATUS
      // =====================================================

      completed: true,

      completedAt: new Date().toISOString(),

      // =====================================================
      // EXTRA CALCULATED VALUE
      // =====================================================
      //
      // If your backend schema does not contain this field,
      // Mongoose will simply ignore it when strict mode is used.
      //
      // It is useful if your backend later adds monthlyExpenses.
      // =====================================================

      monthlyExpenses: expenses,
    };
  };

  // =========================================================
  // SAVE PROFILE
  // =========================================================

  const saveProfile = async (event) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    setError("");
    setSuccess("");

    // -------------------------------------------------------
    // VALIDATE
    // -------------------------------------------------------

    const isValid = validateForm();

    if (!isValid) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    // -------------------------------------------------------
    // TOKEN
    // -------------------------------------------------------

    const token = getToken();

    if (!token) {
      setError(
        "Your login session was not found. Please login again."
      );

      return;
    }

    // -------------------------------------------------------
    // START SAVING
    // -------------------------------------------------------

    setSaving(true);

    try {
      const profilePayload = createProfilePayload();

      console.log(
        "FINOVA PROFILE PAYLOAD:",
        profilePayload
      );

      // =====================================================
      // FIRST ROUTE
      // =====================================================
      //
      // Your current Finova setup uses /api/profile.
      //
      // =====================================================

      let response;

      try {
        response = await api.put(
          "/profile",
          profilePayload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
      } catch (firstError) {
        // ===================================================
        // FALLBACK
        // ===================================================
        //
        // Some older versions of your backend used:
        //
        // /api/auth/profile
        //
        // Only try this when the first endpoint does not exist.
        // Do NOT retry for normal validation/server errors.
        // ===================================================

        if (
          firstError?.response?.status === 404
        ) {
          response = await api.put(
            "/auth/profile",
            profilePayload,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
        } else {
          throw firstError;
        }
      }

      console.log(
        "PROFILE SAVE RESPONSE:",
        response.data
      );

      // =====================================================
      // CHECK RESPONSE
      // =====================================================

      if (
        response.data?.success === false
      ) {
        throw new Error(
          response.data?.message ||
            "Unable to save your profile."
        );
      }

      // =====================================================
      // GET SAVED DATA
      // =====================================================

      const savedProfile =
        response.data?.profile ||
        response.data?.user ||
        response.data?.data ||
        null;

      // =====================================================
      // LOCAL STORAGE
      // =====================================================

      localStorage.setItem(
        "profileCompleted",
        "true"
      );

      if (savedProfile) {
        localStorage.setItem(
          "finovaProfile",
          JSON.stringify(savedProfile)
        );

        // Keep user information if backend returned it.
        if (
          response.data?.user
        ) {
          localStorage.setItem(
            "finova_user",
            JSON.stringify(
              response.data.user
            )
          );
        }
      }

      // =====================================================
      // SUCCESS
      // =====================================================

      setSuccess(
        "Profile saved successfully."
      );

      // =====================================================
      // REDIRECT
      // =====================================================

      setTimeout(() => {
        navigate("/dashboard", {
          replace: true,
        });
      }, 700);
    } catch (error) {
      console.error(
        "PROFILE SETUP ERROR:",
        error
      );

      const status =
        error?.response?.status;

      const serverMessage =
        error?.response?.data?.message;

      // -----------------------------------------------------
      // AUTH ERROR
      // -----------------------------------------------------

      if (
        status === 401 ||
        status === 403
      ) {
        setError(
          "Your login session has expired. Please login again."
        );

        return;
      }

      // -----------------------------------------------------
      // VALIDATION ERROR
      // -----------------------------------------------------

      if (status === 400) {
        setError(
          serverMessage ||
            "Some profile information is invalid. Please check your details."
        );

        return;
      }

      // -----------------------------------------------------
      // NOT FOUND
      // -----------------------------------------------------

      if (status === 404) {
        setError(
          "Profile API route was not found. Please check your backend profile route."
        );

        return;
      }

      // -----------------------------------------------------
      // DUPLICATE KEY
      // -----------------------------------------------------

      if (
        error?.response?.data?.error?.includes?.(
          "E11000"
        ) ||
        error?.message?.includes?.(
          "E11000"
        )
      ) {
        setError(
          "A profile already exists for this account. Please refresh the page and try again."
        );

        return;
      }

      // -----------------------------------------------------
      // GENERAL ERROR
      // -----------------------------------------------------

      setError(
        serverMessage ||
          error?.message ||
          "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // FORMAT MONEY
  // =========================================================

  const formatMoney = (amount) => {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(amount || 0);
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="profile-setup-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .profile-setup-page {
          min-height: 100vh;
          width: 100%;
          padding: 32px 18px 50px;

          background:
            radial-gradient(
              circle at top left,
              rgba(72, 112, 255, 0.13),
              transparent 32%
            ),
            radial-gradient(
              circle at bottom right,
              rgba(157, 78, 221, 0.12),
              transparent 32%
            ),
            #f7f9ff;

          color: #172033;

          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        .profile-setup-container {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
        }

        /* ============================================
           HEADER
        ============================================ */

        .setup-top {
          text-align: center;
          margin-bottom: 28px;
        }

        .setup-brand {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 14px;

          font-size: 21px;
          font-weight: 800;
          color: #24305c;
        }

        .setup-brand-icon {
          width: 42px;
          height: 42px;
          border-radius: 13px;

          display: flex;
          align-items: center;
          justify-content: center;

          color: white;

          background:
            linear-gradient(
              135deg,
              #4779ff,
              #8b4df5
            );

          box-shadow:
            0 12px 28px
            rgba(77, 96, 220, 0.22);
        }

        .setup-top h1 {
          margin: 0;

          font-size: clamp(28px, 4vw, 42px);
          line-height: 1.1;
          font-weight: 850;
          letter-spacing: -1.3px;

          color: #18213c;
        }

        .setup-top h1 span {
          background:
            linear-gradient(
              90deg,
              #4779ff,
              #8b4df5
            );

          -webkit-background-clip: text;
          background-clip: text;

          -webkit-text-fill-color: transparent;
        }

        .setup-top p {
          max-width: 650px;
          margin: 12px auto 0;

          color: #737d96;
          font-size: 15px;
          line-height: 1.65;
        }

        .setup-time {
          display: inline-flex;
          align-items: center;
          gap: 7px;

          margin-top: 15px;
          padding: 7px 12px;

          border-radius: 999px;

          background: #eef3ff;
          color: #5067c9;

          font-size: 12px;
          font-weight: 700;
        }

        /* ============================================
           MAIN GRID
        ============================================ */

        .setup-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 22px;
          align-items: start;
        }

        /* ============================================
           CARD
        ============================================ */

        .setup-card {
          background: rgba(255, 255, 255, 0.97);

          border: 1px solid #e4e8f3;
          border-radius: 25px;

          box-shadow:
            0 22px 65px
            rgba(35, 51, 105, 0.09);

          overflow: hidden;
        }

        .setup-card-header {
          padding: 25px 27px 20px;

          border-bottom: 1px solid #edf0f6;
        }

        .setup-card-header h2 {
          margin: 0;

          display: flex;
          align-items: center;
          gap: 9px;

          font-size: 19px;
          font-weight: 800;
          color: #202a47;
        }

        .setup-card-header p {
          margin: 7px 0 0;

          color: #7a8399;
          font-size: 13px;
          line-height: 1.5;
        }

        .setup-form {
          padding: 25px 27px 28px;
        }

        /* ============================================
           SECTION
        ============================================ */

        .form-section {
          margin-bottom: 27px;
        }

        .form-section:last-child {
          margin-bottom: 0;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 10px;

          margin-bottom: 15px;
        }

        .section-icon {
          width: 35px;
          height: 35px;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 10px;

          color: #5269d8;
          background: #eef2ff;
        }

        .section-title h3 {
          margin: 0;

          font-size: 15px;
          font-weight: 800;
          color: #26304d;
        }

        .section-title p {
          margin: 2px 0 0;

          color: #8a92a5;
          font-size: 11px;
        }

        /* ============================================
           FORM GRID
        ============================================ */

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .field {
          min-width: 0;
        }

        .field.full {
          grid-column: 1 / -1;
        }

        .field label {
          display: block;

          margin-bottom: 7px;

          font-size: 12px;
          font-weight: 750;
          color: #4a536d;
        }

        .required {
          color: #e14f6f;
        }

        .input-box {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 13px;
          top: 50%;

          transform: translateY(-50%);

          color: #8b94aa;

          pointer-events: none;
        }

        .field input {
          width: 100%;
          height: 48px;

          border: 1px solid #dfe4ef;
          border-radius: 12px;

          background: #fbfcff;

          padding: 0 14px 0 42px;

          outline: none;

          color: #202a45;

          font-size: 14px;

          transition:
            border-color 0.2s,
            box-shadow 0.2s,
            background 0.2s;
        }

        .field input::placeholder {
          color: #aab1c0;
        }

        .field input:focus {
          border-color: #7186e9;

          background: white;

          box-shadow:
            0 0 0 4px
            rgba(91, 112, 224, 0.09);
        }

        .field input[type="date"] {
          padding-right: 12px;
        }

        .field-help {
          margin-top: 5px;

          color: #9098a9;
          font-size: 11px;
          line-height: 1.4;
        }

        /* ============================================
           MONEY INPUT
        ============================================ */

        .money-prefix {
          position: absolute;
          left: 13px;
          top: 50%;

          transform: translateY(-50%);

          color: #6675d1;

          font-weight: 800;

          pointer-events: none;
        }

        .money-input {
          padding-left: 36px !important;
        }

        /* ============================================
           PREVIEW
        ============================================ */

        .preview-card {
          position: sticky;
          top: 20px;

          background:
            linear-gradient(
              145deg,
              #1d2855,
              #303d82
            );

          color: white;

          border-radius: 25px;

          padding: 23px;

          overflow: hidden;

          box-shadow:
            0 22px 55px
            rgba(35, 48, 105, 0.22);
        }

        .preview-card::before {
          content: "";

          position: absolute;

          width: 180px;
          height: 180px;

          right: -80px;
          top: -75px;

          border-radius: 50%;

          background:
            rgba(255,255,255,0.07);
        }

        .preview-card::after {
          content: "";

          position: absolute;

          width: 120px;
          height: 120px;

          left: -60px;
          bottom: -60px;

          border-radius: 50%;

          background:
            rgba(255,255,255,0.05);
        }

        .preview-content {
          position: relative;
          z-index: 1;
        }

        .preview-label {
          display: flex;
          align-items: center;
          gap: 8px;

          color: #cbd4ff;

          font-size: 12px;
          font-weight: 700;
        }

        .preview-title {
          margin: 9px 0 4px;

          font-size: 22px;
          font-weight: 850;
        }

        .preview-subtitle {
          margin: 0 0 22px;

          color: #b5c0ec;

          font-size: 12px;
          line-height: 1.5;
        }

        .preview-main-value {
          padding: 17px;

          border-radius: 16px;

          background:
            rgba(255,255,255,0.10);

          border:
            1px solid
            rgba(255,255,255,0.10);

          margin-bottom: 12px;
        }

        .preview-main-value small {
          display: block;

          color: #b9c3ee;

          font-size: 11px;
        }

        .preview-main-value strong {
          display: block;

          margin-top: 4px;

          font-size: 27px;
          font-weight: 850;
        }

        .preview-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .preview-stat {
          padding: 14px;

          border-radius: 15px;

          background:
            rgba(255,255,255,0.08);

          border:
            1px solid
            rgba(255,255,255,0.08);
        }

        .preview-stat span {
          display: block;

          color: #b8c1e9;

          font-size: 10px;
        }

        .preview-stat strong {
          display: block;

          margin-top: 5px;

          font-size: 15px;
        }

        .preview-goal {
          margin-top: 10px;

          padding: 14px;

          border-radius: 15px;

          background:
            rgba(255,255,255,0.08);

          border:
            1px solid
            rgba(255,255,255,0.08);
        }

        .preview-goal-header {
          display: flex;
          justify-content: space-between;
          gap: 10px;
        }

        .preview-goal-header span {
          color: #b9c2eb;
          font-size: 10px;
        }

        .preview-goal-header strong {
          font-size: 12px;
        }

        .preview-progress {
          height: 6px;

          margin-top: 11px;

          border-radius: 999px;

          background:
            rgba(255,255,255,0.13);

          overflow: hidden;
        }

        .preview-progress span {
          display: block;

          height: 100%;

          width: 0%;

          border-radius: inherit;

          background:
            linear-gradient(
              90deg,
              #9db0ff,
              #d7a5ff
            );

          transition: width 0.3s ease;
        }

        .preview-security {
          display: flex;
          align-items: flex-start;
          gap: 9px;

          margin-top: 20px;

          color: #bdc7ed;

          font-size: 10px;
          line-height: 1.5;
        }

        /* ============================================
           ERROR / SUCCESS
        ============================================ */

        .message-box {
          display: flex;
          align-items: flex-start;
          gap: 10px;

          padding: 12px 14px;

          margin-bottom: 20px;

          border-radius: 12px;

          font-size: 12px;
          line-height: 1.5;
        }

        .error-box {
          color: #a42f49;

          background: #fff0f3;

          border: 1px solid #ffd5dd;
        }

        .success-box {
          color: #19704b;

          background: #edfff7;

          border: 1px solid #c9f2df;
        }

        /* ============================================
           FOOTER
        ============================================ */

        .setup-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 20px;

          margin-top: 28px;

          padding-top: 21px;

          border-top: 1px solid #edf0f5;
        }

        .footer-note {
          display: flex;
          align-items: center;
          gap: 8px;

          color: #81899d;

          font-size: 11px;
          line-height: 1.4;
        }

        .save-button {
          min-width: 190px;
          height: 50px;

          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;

          border: none;
          border-radius: 13px;

          color: white;

          background:
            linear-gradient(
              135deg,
              #4779ff,
              #7955e9
            );

          box-shadow:
            0 12px 24px
            rgba(77, 97, 220, 0.22);

          cursor: pointer;

          font-size: 13px;
          font-weight: 800;

          transition:
            transform 0.2s,
            box-shadow 0.2s,
            opacity 0.2s;
        }

        .save-button:hover:not(:disabled) {
          transform: translateY(-1px);

          box-shadow:
            0 15px 28px
            rgba(77, 97, 220, 0.27);
        }

        .save-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* ============================================
           RESPONSIVE
        ============================================ */

        @media (max-width: 900px) {
          .setup-main-grid {
            grid-template-columns: 1fr;
          }

          .preview-card {
            position: relative;
            top: auto;
          }
        }

        @media (max-width: 650px) {
          .profile-setup-page {
            padding:
              20px
              12px
              35px;
          }

          .setup-card {
            border-radius: 19px;
          }

          .setup-card-header,
          .setup-form {
            padding-left: 18px;
            padding-right: 18px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .field.full {
            grid-column: auto;
          }

          .setup-footer {
            flex-direction: column;
            align-items: stretch;
          }

          .footer-note {
            justify-content: center;
            text-align: center;
          }

          .save-button {
            width: 100%;
          }

          .preview-card {
            padding: 20px;
          }
        }

        @media (max-width: 420px) {
          .profile-setup-page {
            padding-left: 9px;
            padding-right: 9px;
          }

          .setup-top h1 {
            font-size: 28px;
          }

          .setup-top p {
            font-size: 13px;
          }

          .preview-stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="profile-setup-container">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <header className="setup-top">

          <div className="setup-brand">
            <div className="setup-brand-icon">
              <Wallet size={21} />
            </div>

            Finova
          </div>

          <h1>
            Let's set up your{" "}
            <span>financial profile</span>
          </h1>

          <p>
            Just a few details are enough to personalize
            your Finova dashboard. You can add more
            information later.
          </p>

          <div className="setup-time">
            <Sparkles size={13} />
            Takes about 1 minute
          </div>

        </header>

        {/* =====================================================
            MAIN
        ===================================================== */}

        <div className="setup-main-grid">

          {/* ===================================================
              FORM CARD
          =================================================== */}

          <div className="setup-card">

            <div className="setup-card-header">

              <h2>
                <Sparkles
                  size={20}
                  color="#6476df"
                />

                Your basic financial information
              </h2>

              <p>
                We only ask for the information needed
                to create your initial dashboard.
              </p>

            </div>

            <form
              className="setup-form"
              onSubmit={saveProfile}
            >

              {/* =================================================
                  ERROR
              ================================================= */}

              {error && (
                <div className="message-box error-box">
                  <AlertCircle
                    size={17}
                    style={{
                      flexShrink: 0,
                      marginTop: 1,
                    }}
                  />

                  <span>{error}</span>
                </div>
              )}

              {/* =================================================
                  SUCCESS
              ================================================= */}

              {success && (
                <div className="message-box success-box">
                  <CheckCircle2
                    size={17}
                    style={{
                      flexShrink: 0,
                      marginTop: 1,
                    }}
                  />

                  <span>{success}</span>
                </div>
              )}

              {/* =================================================
                  ABOUT YOU
              ================================================= */}

              <section className="form-section">

                <div className="section-title">

                  <div className="section-icon">
                    <User size={18} />
                  </div>

                  <div>
                    <h3>About You</h3>
                    <p>Basic information</p>
                  </div>

                </div>

                <div className="form-grid">

                  {/* FULL NAME */}

                  <div className="field full">

                    <label>
                      Full Name{" "}
                      <span className="required">
                        *
                      </span>
                    </label>

                    <div className="input-box">

                      <User
                        className="input-icon"
                        size={17}
                      />

                      <input
                        type="text"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        autoComplete="name"
                        disabled={saving}
                      />

                    </div>

                  </div>

                  {/* OCCUPATION */}

                  <div className="field full">

                    <label>
                      Occupation{" "}
                      <span className="required">
                        *
                      </span>
                    </label>

                    <div className="input-box">

                      <BriefcaseBusiness
                        className="input-icon"
                        size={17}
                      />

                      <input
                        type="text"
                        name="occupation"
                        value={form.occupation}
                        onChange={handleChange}
                        placeholder="e.g. Student, Developer, Freelancer"
                        autoComplete="organization-title"
                        disabled={saving}
                      />

                    </div>

                  </div>

                </div>

              </section>

              {/* =================================================
                  MONEY
              ================================================= */}

              <section className="form-section">

                <div className="section-title">

                  <div className="section-icon">
                    <IndianRupee size={18} />
                  </div>

                  <div>
                    <h3>Your Monthly Money</h3>
                    <p>Approximate amounts are fine</p>
                  </div>

                </div>

                <div className="form-grid">

                  {/* INCOME */}

                  <div className="field">

                    <label>
                      Monthly Income{" "}
                      <span className="required">
                        *
                      </span>
                    </label>

                    <div className="input-box">

                      <span className="money-prefix">
                        ₹
                      </span>

                      <input
                        className="money-input"
                        type="number"
                        name="monthlyIncome"
                        value={form.monthlyIncome}
                        onChange={handleChange}
                        placeholder="50000"
                        min="0"
                        step="1"
                        disabled={saving}
                      />

                    </div>

                  </div>

                  {/* EXPENSES */}

                  <div className="field">

                    <label>
                      Monthly Expenses{" "}
                      <span className="required">
                        *
                      </span>
                    </label>

                    <div className="input-box">

                      <span className="money-prefix">
                        ₹
                      </span>

                      <input
                        className="money-input"
                        type="number"
                        name="monthlyExpenses"
                        value={form.monthlyExpenses}
                        onChange={handleChange}
                        placeholder="30000"
                        min="0"
                        step="1"
                        disabled={saving}
                      />

                    </div>

                  </div>

                  {/* BUDGET */}

                  <div className="field full">

                    <label>
                      Monthly Budget{" "}
                      <span className="required">
                        *
                      </span>
                    </label>

                    <div className="input-box">

                      <span className="money-prefix">
                        ₹
                      </span>

                      <input
                        className="money-input"
                        type="number"
                        name="monthlyBudget"
                        value={form.monthlyBudget}
                        onChange={handleChange}
                        placeholder="40000"
                        min="0"
                        step="1"
                        disabled={saving}
                      />

                    </div>

                    <div className="field-help">
                      The maximum amount you plan to spend
                      each month.
                    </div>

                  </div>

                </div>

              </section>

              {/* =================================================
                  GOAL
              ================================================= */}

              <section className="form-section">

                <div className="section-title">

                  <div className="section-icon">
                    <Target size={18} />
                  </div>

                  <div>
                    <h3>Your First Savings Goal</h3>
                    <p>Optional — you can add it later</p>
                  </div>

                </div>

                <div className="form-grid">

                  {/* GOAL NAME */}

                  <div className="field">

                    <label>
                      Goal Name
                    </label>

                    <div className="input-box">

                      <Target
                        className="input-icon"
                        size={17}
                      />

                      <input
                        type="text"
                        name="goalName"
                        value={form.goalName}
                        onChange={handleChange}
                        placeholder="e.g. New Laptop"
                        disabled={saving}
                      />

                    </div>

                  </div>

                  {/* SAVINGS TARGET */}

                  <div className="field">

                    <label>
                      Target Amount
                    </label>

                    <div className="input-box">

                      <span className="money-prefix">
                        ₹
                      </span>

                      <input
                        className="money-input"
                        type="number"
                        name="savingsTarget"
                        value={form.savingsTarget}
                        onChange={handleChange}
                        placeholder="10000"
                        min="0"
                        step="1"
                        disabled={saving}
                      />

                    </div>

                  </div>

                  {/* TARGET DATE */}

                  <div className="field full">

                    <label>
                      Target Date
                    </label>

                    <div className="input-box">

                      <CalendarDays
                        className="input-icon"
                        size={17}
                      />

                      <input
                        type="date"
                        name="targetDate"
                        value={form.targetDate}
                        onChange={handleChange}
                        disabled={saving}
                      />

                    </div>

                  </div>

                </div>

              </section>

              {/* =================================================
                  FOOTER
              ================================================= */}

              <div className="setup-footer">

                <div className="footer-note">
                  <ShieldCheck
                    size={16}
                    color="#6576d4"
                  />

                  Your information is securely
                  saved to your Finova account.
                </div>

                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >

                  {saving ? (
                    <>
                      <Loader2
                        size={18}
                        className="spin"
                      />

                      Saving...
                    </>
                  ) : (
                    <>
                      Save & Continue

                      <ArrowRight size={18} />
                    </>
                  )}

                </button>

              </div>

            </form>

          </div>

          {/* ===================================================
              LIVE PREVIEW
          =================================================== */}

          <aside className="preview-card">

            <div className="preview-content">

              <div className="preview-label">
                <Sparkles size={14} />

                FINOVA PREVIEW
              </div>

              <div className="preview-title">
                Your money snapshot
              </div>

              <p className="preview-subtitle">
                This is approximately how your
                dashboard will understand your
                monthly finances.
              </p>

              {/* AVAILABLE */}

              <div className="preview-main-value">

                <small>
                  Available after expenses
                </small>

                <strong>
                  {formatMoney(
                    calculations.availableMoney
                  )}
                </strong>

              </div>

              {/* STATS */}

              <div className="preview-stats">

                <div className="preview-stat">

                  <span>
                    Monthly Income
                  </span>

                  <strong>
                    {formatMoney(
                      calculations.income
                    )}
                  </strong>

                </div>

                <div className="preview-stat">

                  <span>
                    Monthly Expenses
                  </span>

                  <strong>
                    {formatMoney(
                      calculations.expenses
                    )}
                  </strong>

                </div>

                <div className="preview-stat">

                  <span>
                    Monthly Budget
                  </span>

                  <strong>
                    {formatMoney(
                      calculations.budget
                    )}
                  </strong>

                </div>

                <div className="preview-stat">

                  <span>
                    Potential Savings
                  </span>

                  <strong>
                    {calculations.savingsPercentage}%
                  </strong>

                </div>

              </div>

              {/* GOAL */}

              {form.goalName.trim() && (
                <div className="preview-goal">

                  <div className="preview-goal-header">

                    <span>
                      Savings Goal
                    </span>

                    <strong>
                      {formatMoney(
                        Number(
                          form.savingsTarget
                        ) || 0
                      )}
                    </strong>

                  </div>

                  <div className="preview-goal-header">
                    <span>
                      {form.goalName}
                    </span>

                    <span>
                      0% saved
                    </span>
                  </div>

                  <div className="preview-progress">
                    <span />
                  </div>

                </div>
              )}

              {/* SECURITY */}

              <div className="preview-security">

                <ShieldCheck
                  size={15}
                  style={{
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                />

                <span>
                  Detailed expense categories,
                  transactions, budgets and
                  additional settings can be
                  managed later inside Finova.
                </span>

              </div>

            </div>

          </aside>

        </div>

      </div>
    </div>
  );
};

export default ProfileSetup;