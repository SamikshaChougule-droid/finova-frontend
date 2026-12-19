import React, { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  BriefcaseBusiness,
  Pencil,
  ShieldCheck,
  Lock,
  Bell,
  Sparkles,
  X,
  Check,
  Wallet,
  Eye,
  EyeOff,
  Loader2,
  CircleDollarSign,
} from "lucide-react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

const Profile = () => {
  const outletContext = useOutletContext() || {};
  const darkMode = outletContext.darkMode || false;

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    occupation: "",
    location: "",
    monthlyIncome: 0,
    currency: "INR",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showEdit, setShowEdit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // =========================================================
  // GET TOKEN
  // =========================================================

  const getToken = () => {
    return (
      localStorage.getItem("finova_token") ||
      sessionStorage.getItem("finova_token")
    );
  };

  // =========================================================
  // FETCH PROFILE
  // Load both account data and the financial Profile document.
  // Profile Setup saves financial data through /api/profile.
  // =========================================================

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      console.log("Profile token found:", !!token);

      if (!token) {
        setError("Your session has expired. Please login again.");
        setProfile(null);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Account data contains email/name/phone.
      // Financial data is stored by Profile Setup in /api/profile.
      const [userResult, profileResult] = await Promise.allSettled([
        axios.get(`${API_URL}/auth/me`, { headers }),
        axios.get(`${API_URL}/profile`, { headers }),
      ]);

      const userResponse =
        userResult.status === "fulfilled"
          ? userResult.value.data
          : null;

      const profileResponse =
        profileResult.status === "fulfilled"
          ? profileResult.value.data
          : null;

      console.log("AUTH PROFILE RESPONSE:", userResponse);
      console.log("FINANCIAL PROFILE RESPONSE:", profileResponse);

      const user =
        userResponse?.user ||
        userResponse?.data?.user ||
        userResponse ||
        {};

      const savedProfile =
        profileResponse?.profile ||
        profileResponse?.data?.profile ||
        profileResponse?.data ||
        profileResponse ||
        {};

      // Some APIs return the user inside the Profile document.
      const embeddedUser =
        savedProfile?.user &&
        typeof savedProfile.user === "object"
          ? savedProfile.user
          : {};

      const expenses =
        savedProfile?.expenses &&
        typeof savedProfile.expenses === "object"
          ? savedProfile.expenses
          : {};

      const calculatedExpenses = Object.values(expenses).reduce(
        (total, value) => total + (Number(value) || 0),
        0
      );

      const monthlyExpenses =
        Number(
          savedProfile?.monthlyExpenses ??
            savedProfile?.totalExpenses
        ) || calculatedExpenses;

      const normalizedProfile = {
        id:
          savedProfile?._id ||
          savedProfile?.id ||
          user?._id ||
          user?.id ||
          "",

        name:
          savedProfile?.fullName ||
          savedProfile?.name ||
          user?.fullName ||
          user?.name ||
          embeddedUser?.fullName ||
          embeddedUser?.name ||
          "",

        email:
          user?.email ||
          savedProfile?.email ||
          embeddedUser?.email ||
          "",

        phone:
          savedProfile?.phone ||
          user?.phone ||
          embeddedUser?.phone ||
          "",

        dob:
          savedProfile?.dateOfBirth ||
          savedProfile?.dob ||
          user?.dob ||
          embeddedUser?.dob ||
          "",

        occupation:
          savedProfile?.occupation ||
          user?.occupation ||
          embeddedUser?.occupation ||
          "Not added",

        location:
          savedProfile?.city ||
          savedProfile?.location ||
          user?.location ||
          embeddedUser?.location ||
          "India",

        monthlyIncome:
          Number(savedProfile?.monthlyIncome ?? user?.monthlyIncome) || 0,

        monthlyExpenses,

        monthlyBudget:
          Number(savedProfile?.monthlyBudget) || 0,

        savingsTarget:
          Number(savedProfile?.savingsTarget) || 0,

        emergencyFundTarget:
          Number(savedProfile?.emergencyFundTarget) || 0,

        savingsPercentage:
          Number(savedProfile?.savingsPercentage) || 0,

        incomeType:
          savedProfile?.incomeType || "Salary",

        incomeFrequency:
          savedProfile?.incomeFrequency || "Monthly",

        additionalIncome:
          Number(savedProfile?.additionalIncome) || 0,

        expenses,

        goals:
          Array.isArray(savedProfile?.goals)
            ? savedProfile.goals
            : [],

        currency:
          savedProfile?.currency ||
          user?.currency ||
          "INR",

        notifications:
          savedProfile?.notifications ?? true,

        budgetAlerts:
          savedProfile?.budgetAlerts ?? true,

        goalReminders:
          savedProfile?.goalReminders ?? true,

        aiAdvice:
          savedProfile?.aiAdvice ?? true,

        completed:
          savedProfile?.completed ??
          savedProfile?.profileSetupCompleted ??
          false,

        avatar:
          savedProfile?.avatar ||
          user?.avatar ||
          embeddedUser?.avatar ||
          "",
      };

      // If the financial Profile endpoint is unavailable but auth/me works,
      // still show the account information instead of breaking the page.
      if (
        userResult.status === "rejected" &&
        profileResult.status === "rejected"
      ) {
        throw (
          userResult.reason ||
          profileResult.reason ||
          new Error("Unable to load profile")
        );
      }

      setProfile(normalizedProfile);
      setForm(normalizedProfile);

      console.log("NORMALIZED PROFILE:", normalizedProfile);
    } catch (err) {
      console.error("PROFILE ERROR:", err?.response?.data || err);

      if (err?.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else {
        setError(
          err?.response?.data?.message ||
            "Unable to load your profile."
        );
      }

      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // =========================================================
  // SAVE PROFILE
  // Save edits to the same Profile document used by Profile Setup.
  // =========================================================

  const saveProfile = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSaving(true);

      const token = getToken();

      if (!token) {
        setError("Your session has expired. Please login again.");
        return;
      }

      const payload = {
        // Names used by ProfileSetup.jsx
        fullName: form.name.trim(),
        dateOfBirth: form.dob || "",
        city: form.location || "",
        occupation: form.occupation || "",
        monthlyIncome: Number(form.monthlyIncome) || 0,
        currency: form.currency || "INR",

        // Keep the already saved financial information intact.
        monthlyBudget: Number(form.monthlyBudget) || 0,
        savingsTarget: Number(form.savingsTarget) || 0,
        emergencyFundTarget:
          Number(form.emergencyFundTarget) || 0,
        savingsPercentage:
          Number(form.savingsPercentage) || 0,
        incomeType: form.incomeType || "Salary",
        incomeFrequency: form.incomeFrequency || "Monthly",
        additionalIncome:
          Number(form.additionalIncome) || 0,
        expenses: form.expenses || {},
        goals: Array.isArray(form.goals) ? form.goals : [],
        notifications: form.notifications ?? true,
        budgetAlerts: form.budgetAlerts ?? true,
        goalReminders: form.goalReminders ?? true,
        aiAdvice: form.aiAdvice ?? true,
        completed: form.completed ?? true,
        completedAt: form.completedAt || undefined,
      };

      console.log("SAVING PROFILE:", payload);

      const response = await axios.put(
        `${API_URL}/profile`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("PROFILE UPDATE RESPONSE:", response.data);

      // Refresh from MongoDB so the UI always displays the real saved data.
      await fetchProfile();

      setShowEdit(false);
      setMessage("Profile updated successfully.");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (err) {
      console.error(
        "UPDATE PROFILE ERROR:",
        err?.response?.data || err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // CHANGE PASSWORD
  // =========================================================

  const changePassword = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      setError("Please fill in all password fields.");
      return;
    }

    if (
      passwordForm.newPassword !==
      passwordForm.confirmPassword
    ) {
      setError("New passwords do not match.");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setSaving(true);

      const token = getToken();

      if (!token) {
        setError("Your session has expired. Please login again.");
        return;
      }

      await axios.put(
        `${API_URL}/auth/change-password`,
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPassword(false);

      setMessage("Password changed successfully.");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (err) {
      console.error("CHANGE PASSWORD ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Unable to change password."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div
        className={`profile-page ${
          darkMode ? "dark" : "light"
        }`}
      >
        <style>{profileStyles}</style>

        <div className="profile-loading">
          <Loader2 size={32} className="spin" />
          <span>Loading your profile...</span>
        </div>
      </div>
    );
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (!profile) {
    return (
      <div
        className={`profile-page ${
          darkMode ? "dark" : "light"
        }`}
      >
        <style>{profileStyles}</style>

        <div className="profile-error-card">
          <div className="profile-error-icon">
            <ShieldCheck size={32} />
          </div>

          <h3>Unable to load profile</h3>

          <p>
            {error ||
              "Please login again to continue."}
          </p>

          <button
            className="primary-btn"
            onClick={fetchProfile}
          >
            <Loader2 size={15} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // INITIALS
  // =========================================================

  const initials =
    profile.name
      ?.split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const income = Number(profile.monthlyIncome || 0);
  const expenses = Number(profile.monthlyExpenses || 0);
  const monthlyBudget = Number(profile.monthlyBudget || 0);
  const savingsTarget = Number(profile.savingsTarget || 0);
  const emergencyFundTarget = Number(
    profile.emergencyFundTarget || 0
  );

  // =========================================================
  // UI
  // =========================================================

  return (
    <div
      className={`profile-page ${
        darkMode ? "dark" : "light"
      }`}
    >
      <style>{profileStyles}</style>

      <div className="profile-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="profile-header">
          <div className="profile-header-circle" />

          <div className="profile-main">
            <div className="profile-avatar">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name}
                />
              ) : (
                initials
              )}
            </div>

            <div className="profile-heading-content">
              <div className="profile-kicker">
                <Sparkles size={12} />
                FINOVA PROFILE
              </div>

              <h1 className="profile-name">
                {profile.name || "User"}
              </h1>

              <div className="profile-email">
                {profile.email || "No email added"}
              </div>

              <span className="profile-status">
                <Check size={11} />
                Account Active
              </span>
            </div>
          </div>

          <button
            className="profile-edit-btn"
            onClick={() => {
              setForm({ ...profile });
              setError("");
              setShowEdit(true);
            }}
          >
            <Pencil size={14} />
            Edit Profile
          </button>
        </section>

        {/* =================================================
            MESSAGES
        ================================================= */}

        {message && (
          <div className="success-message">
            <Check size={16} />
            {message}
          </div>
        )}

        {error && (
          <div className="error-message">
            <X size={16} />
            <span>{error}</span>

            <button
              onClick={() => setError("")}
            >
              <X size={13} />
            </button>
          </div>
        )}

        {/* =================================================
            MAIN GRID
        ================================================= */}

        <div className="profile-grid">

          {/* =================================================
              LEFT COLUMN
          ================================================= */}

          <div>

            {/* PERSONAL INFORMATION */}

            <section className="profile-card">
              <div className="profile-card-title">
                <div className="title-icon">
                  <UserRound size={17} />
                </div>

                <div>
                  <h3>Personal Information</h3>
                  <span>
                    Your basic account details
                  </span>
                </div>
              </div>

              <div className="info-grid">

                <InfoItem
                  icon={<UserRound size={16} />}
                  label="Full Name"
                  value={
                    profile.name || "Not added"
                  }
                />

                <InfoItem
                  icon={<Mail size={16} />}
                  label="Email"
                  value={
                    profile.email || "Not added"
                  }
                />

                <InfoItem
                  icon={<Phone size={16} />}
                  label="Phone"
                  value={
                    profile.phone || "Not added"
                  }
                />

                <InfoItem
                  icon={<CalendarDays size={16} />}
                  label="Date of Birth"
                  value={
                    profile.dob || "Not added"
                  }
                />

                <InfoItem
                  icon={
                    <BriefcaseBusiness size={16} />
                  }
                  label="Occupation"
                  value={
                    profile.occupation ||
                    "Not added"
                  }
                />

                <InfoItem
                  icon={<MapPin size={16} />}
                  label="Location"
                  value={
                    profile.location ||
                    "Not added"
                  }
                />
              </div>
            </section>

            {/* FINANCIAL PROFILE */}

            <section className="profile-card">
              <div className="profile-card-title">
                <div className="title-icon green">
                  <Wallet size={17} />
                </div>

                <div>
                  <h3>Financial Profile</h3>

                  <span>
                    Information used by Finova
                  </span>
                </div>
              </div>

              <div className="financial-profile-grid">

                <FinancialValue
                  icon={<CircleDollarSign size={19} />}
                  label="Monthly Income"
                  value={income}
                  tone="green"
                />

                <FinancialValue
                  icon={<Wallet size={19} />}
                  label="Monthly Expenses"
                  value={expenses}
                  tone="red"
                />

                <FinancialValue
                  icon={<Wallet size={19} />}
                  label="Monthly Budget"
                  value={monthlyBudget}
                  tone="blue"
                />

                <FinancialValue
                  icon={<Sparkles size={19} />}
                  label="Savings Target"
                  value={savingsTarget}
                  tone="purple"
                />

                <div className="income-box financial-income-full">
                  <div className="income-icon">
                    <CircleDollarSign size={21} />
                  </div>

                  <div className="income-content">
                    <div className="income-label">
                      Available After Expenses
                    </div>

                    <div className="income-value">
                      ₹
                      {Math.max(
                        income - expenses,
                        0
                      ).toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="income-badge">
                    {profile.currency || "INR"}
                  </div>
                </div>

                {emergencyFundTarget > 0 && (
                  <div className="financial-mini-note">
                    <span>Emergency Fund Target</span>
                    <strong>
                      ₹{emergencyFundTarget.toLocaleString("en-IN")}
                    </strong>
                  </div>
                )}

              </div>
            </section>

            {/* PREFERENCES */}

            <section className="profile-card">
              <div className="profile-card-title">
                <div className="title-icon purple">
                  <Sparkles size={17} />
                </div>

                <div>
                  <h3>Finova Preferences</h3>

                  <span>
                    Your financial assistant settings
                  </span>
                </div>
              </div>

              <PreferenceRow
                icon={<Sparkles size={16} />}
                title="AI Assistant"
                sub="Personalized financial insights"
                value={profile.aiAdvice ? "Enabled" : "Disabled"}
              />

              <PreferenceRow
                icon={<Bell size={16} />}
                title="Notifications"
                sub="Financial alerts and reminders"
                value={profile.notifications ? "Enabled" : "Disabled"}
              />
            </section>

          </div>

          {/* =================================================
              RIGHT COLUMN
          ================================================= */}

          <div>

            {/* SECURITY */}

            <section className="profile-card">
              <div className="profile-card-title">
                <div className="title-icon">
                  <ShieldCheck size={17} />
                </div>

                <div>
                  <h3>Account Security</h3>

                  <span>
                    Keep your Finova account protected
                  </span>
                </div>
              </div>

              <div className="security-list">

                {/* PASSWORD */}

                <div className="security-item">

                  <div className="security-left">

                    <div className="security-icon">
                      <Lock size={16} />
                    </div>

                    <div>
                      <div className="security-title">
                        Password
                      </div>

                      <div className="security-sub">
                        Your password is protected
                      </div>
                    </div>

                  </div>

                  <button
                    className="security-action"
                    onClick={() => {
                      setError("");
                      setShowPassword(true);
                    }}
                  >
                    Change
                  </button>

                </div>

                {/* TWO FACTOR */}

                <div className="security-item">

                  <div className="security-left">

                    <div className="security-icon">
                      <ShieldCheck size={16} />
                    </div>

                    <div>
                      <div className="security-title">
                        Two-Factor Authentication
                      </div>

                      <div className="security-sub">
                        Extra account protection
                      </div>
                    </div>

                  </div>

                  <span className="security-enabled">
                    Not configured
                  </span>

                </div>

                {/* EMAIL */}

                <div className="security-item">

                  <div className="security-left">

                    <div className="security-icon">
                      <Mail size={16} />
                    </div>

                    <div>
                      <div className="security-title">
                        Email
                      </div>

                      <div className="security-sub">
                        {profile.email}
                      </div>
                    </div>

                  </div>

                  <Check
                    size={18}
                    className="verified-icon"
                  />

                </div>

              </div>
            </section>

            {/* FINANCIAL TWIN */}

            <section className="twin-card">

              <div className="twin-top">
                <div className="twin-icon">
                  <Sparkles size={18} />
                </div>

                <span>
                  FINANCIAL TWIN
                </span>
              </div>

              <h3>
                Your financial profile is ready
              </h3>

              <p>
                Finova uses your financial
                information to personalize
                budgets, savings goals and
                AI-powered insights.
              </p>

              <div className="twin-stats">

                <div className="twin-stat">
                  <span>
                    Monthly Income
                  </span>

                  <strong>
                    ₹
                    {income.toLocaleString(
                      "en-IN"
                    )}
                  </strong>
                </div>

                <div className="twin-stat">
                  <span>
                    AI Assistant
                  </span>

                  <strong>
                    Active
                  </strong>
                </div>

              </div>

            </section>

          </div>
        </div>
      </div>

      {/* =====================================================
          EDIT PROFILE MODAL
      ===================================================== */}

      {showEdit && (
        <div
          className="profile-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !saving
            ) {
              setShowEdit(false);
            }
          }}
        >
          <div className="profile-modal">

            <div className="modal-heading">

              <div>
                <div className="modal-kicker">
                  PROFILE SETTINGS
                </div>

                <h3>
                  Edit Profile
                </h3>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() =>
                  setShowEdit(false)
                }
                disabled={saving}
              >
                <X size={17} />
              </button>

            </div>

            <form
              className="profile-form"
              onSubmit={saveProfile}
            >

              <FormInput
                label="Full Name"
                value={form.name}
                onChange={(value) =>
                  setForm({
                    ...form,
                    name: value,
                  })
                }
              />

              <FormInput
                label="Email"
                type="email"
                value={form.email}
                disabled
                onChange={() => {}}
              />

              <FormInput
                label="Phone"
                value={form.phone}
                onChange={(value) =>
                  setForm({
                    ...form,
                    phone: value,
                  })
                }
              />

              <FormInput
                label="Date of Birth"
                value={form.dob}
                onChange={(value) =>
                  setForm({
                    ...form,
                    dob: value,
                  })
                }
              />

              <FormInput
                label="Occupation"
                value={form.occupation}
                onChange={(value) =>
                  setForm({
                    ...form,
                    occupation: value,
                  })
                }
              />

              <FormInput
                label="Location"
                value={form.location}
                onChange={(value) =>
                  setForm({
                    ...form,
                    location: value,
                  })
                }
              />

              <FormInput
                label="Monthly Income"
                type="number"
                value={form.monthlyIncome}
                onChange={(value) =>
                  setForm({
                    ...form,
                    monthlyIncome: value,
                  })
                }
              />

              <FormInput
                label="Monthly Budget"
                type="number"
                value={form.monthlyBudget}
                onChange={(value) =>
                  setForm({
                    ...form,
                    monthlyBudget: value,
                  })
                }
              />

              <FormInput
                label="Savings Target"
                type="number"
                value={form.savingsTarget}
                onChange={(value) =>
                  setForm({
                    ...form,
                    savingsTarget: value,
                  })
                }
              />

              <div className="modal-actions">

                <button
                  type="button"
                  className="modal-cancel"
                  onClick={() =>
                    setShowEdit(false)
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-save"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2
                        size={14}
                        className="spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      Save Changes
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* =====================================================
          PASSWORD MODAL
      ===================================================== */}

      {showPassword && (
        <div
          className="profile-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !saving
            ) {
              setShowPassword(false);
            }
          }}
        >
          <div className="profile-modal password-modal">

            <div className="modal-heading">

              <div>
                <div className="modal-kicker">
                  ACCOUNT SECURITY
                </div>

                <h3>
                  Change Password
                </h3>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() =>
                  setShowPassword(false)
                }
                disabled={saving}
              >
                <X size={17} />
              </button>

            </div>

            <form
              className="profile-form"
              onSubmit={changePassword}
            >

              <PasswordInput
                label="Current Password"
                value={
                  passwordForm.currentPassword
                }
                visible={showCurrentPassword}
                setVisible={
                  setShowCurrentPassword
                }
                onChange={(value) =>
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: value,
                  })
                }
              />

              <PasswordInput
                label="New Password"
                value={
                  passwordForm.newPassword
                }
                visible={showNewPassword}
                setVisible={
                  setShowNewPassword
                }
                onChange={(value) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: value,
                  })
                }
              />

              <PasswordInput
                label="Confirm New Password"
                value={
                  passwordForm.confirmPassword
                }
                visible={
                  showConfirmPassword
                }
                setVisible={
                  setShowConfirmPassword
                }
                onChange={(value) =>
                  setPasswordForm({
                    ...passwordForm,
                    confirmPassword: value,
                  })
                }
              />

              <div className="password-tip">
                <ShieldCheck size={15} />

                <span>
                  Use at least 6 characters
                  for better security.
                </span>
              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="modal-cancel"
                  onClick={() =>
                    setShowPassword(false)
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-save"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2
                        size={14}
                        className="spin"
                      />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Lock size={14} />
                      Update Password
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================================================
// INFO ITEM
// =========================================================

const InfoItem = ({
  icon,
  label,
  value,
}) => {
  return (
    <div className="info-item">

      <div className="info-icon">
        {icon}
      </div>

      <div className="info-content">

        <div className="info-label">
          {label}
        </div>

        <div className="info-value">
          {value}
        </div>

      </div>

    </div>
  );
};

// =========================================================
// FINANCIAL VALUE
// =========================================================

const FinancialValue = ({
  icon,
  label,
  value,
  tone = "blue",
}) => {
  return (
    <div className={`financial-value-card ${tone}`}>
      <div className="financial-value-icon">
        {icon}
      </div>

      <div className="financial-value-content">
        <span>{label}</span>
        <strong>
          ₹{Number(value || 0).toLocaleString("en-IN")}
        </strong>
      </div>
    </div>
  );
};

// =========================================================
// PREFERENCE ROW
// =========================================================

const PreferenceRow = ({
  icon,
  title,
  sub,
  value,
}) => {
  return (
    <div className="preference-row">

      <div className="preference-left">

        <div className="preference-icon">
          {icon}
        </div>

        <div>
          <div className="preference-title">
            {title}
          </div>

          <div className="preference-sub">
            {sub}
          </div>
        </div>

      </div>

      <span className="profile-badge">
        {value}
      </span>

    </div>
  );
};

// =========================================================
// FORM INPUT
// =========================================================

const FormInput = ({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
}) => {
  return (
    <div className="profile-form-group">

      <label>{label}</label>

      <input
        type={type}
        value={value ?? ""}
        disabled={disabled}
        onChange={(e) =>
          onChange(e.target.value)
        }
      />

    </div>
  );
};

// =========================================================
// PASSWORD INPUT
// =========================================================

const PasswordInput = ({
  label,
  value,
  visible,
  setVisible,
  onChange,
}) => {
  return (
    <div className="profile-form-group">

      <label>{label}</label>

      <div className="password-input-wrapper">

        <input
          type={
            visible
              ? "text"
              : "password"
          }
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          autoComplete="new-password"
        />

        <button
          type="button"
          className="password-eye"
          onClick={() =>
            setVisible(!visible)
          }
        >
          {visible ? (
            <EyeOff size={16} />
          ) : (
            <Eye size={16} />
          )}
        </button>

      </div>
    </div>
  );
};

// =========================================================
// STYLES
// =========================================================

const profileStyles = `

.profile-page {
  --primary: #3882f6;
  --primary2: #6366f1;
  --purple: #8b5cf6;
  --green: #10b981;
  --red: #ef4444;

  min-height: 100%;
  width: 100%;

  color: var(--text);
}

.profile-page.dark {
  --card: #0f1b2d;
  --card2: #111d30;
  --border: #1d3048;
  --text: #f8fafc;
  --muted: #94a3b8;
  --hover: #15253c;
  --input: #101f34;

  --header-bg:
    linear-gradient(
      135deg,
      #0f1b2d,
      #17183b
    );
}

.profile-page.light {
  --card: #ffffff;
  --card2: #ffffff;
  --border: #e4e9f2;
  --text: #172554;
  --muted: #64748b;
  --hover: #f3f6ff;
  --input: #f8faff;

  --header-bg:
    linear-gradient(
      135deg,
      #ffffff,
      #f3f1ff
    );
}

.profile-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.profile-header {
  position: relative;
  overflow: hidden;

  padding: 27px;

  border-radius: 21px;

  margin-bottom: 17px;

  background: var(--header-bg);

  border: 1px solid var(--border);

  box-sizing: border-box;
}

.profile-header-circle {
  position: absolute;

  width: 230px;
  height: 230px;

  right: -100px;
  top: -140px;

  border-radius: 50%;

  border: 1px solid
    rgba(99,102,241,.15);

  box-shadow:
    0 0 0 45px
    rgba(99,102,241,.03);
}

.profile-main {
  position: relative;

  display: flex;
  align-items: center;

  gap: 17px;

  z-index: 2;
}

.profile-avatar {
  width: 76px;
  height: 76px;

  flex-shrink: 0;

  border-radius: 22px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: white;

  font-size: 25px;
  font-weight: 800;

  background:
    linear-gradient(
      135deg,
      #3882f6,
      #8b5cf6
    );

  box-shadow:
    0 15px 30px
    rgba(99,102,241,.22);

  overflow: hidden;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-heading-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.profile-kicker {
  display: flex;
  align-items: center;

  gap: 5px;

  color: var(--primary);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .12em;

  margin-bottom: 5px;
}

.profile-name {
  margin: 0 0 4px;

  font-size: 25px;

  line-height: 1.1;

  font-weight: 800;

  color: var(--text);
}

.profile-email {
  color: var(--muted);

  font-size: 11px;

  margin-bottom: 8px;
}

.profile-status {
  display: inline-flex;
  align-items: center;

  gap: 5px;

  padding: 5px 9px;

  border-radius: 20px;

  background:
    rgba(16,185,129,.1);

  color: var(--green);

  font-size: 9px;

  font-weight: 800;
}

.profile-edit-btn {
  position: absolute;

  right: 24px;
  top: 24px;

  z-index: 5;

  display: flex;
  align-items: center;

  gap: 7px;

  padding: 10px 14px;

  border-radius: 10px;

  border: 1px solid var(--border);

  background: var(--card);

  color: var(--text);

  cursor: pointer;

  font-size: 10px;
  font-weight: 800;

  transition: .2s;
}

.profile-edit-btn:hover {
  border-color: var(--primary);
  transform: translateY(-1px);
}

.success-message,
.error-message {
  display: flex;
  align-items: center;

  gap: 8px;

  padding: 11px 14px;

  margin-bottom: 15px;

  border-radius: 11px;

  font-size: 10px;

  font-weight: 700;
}

.success-message {
  color: var(--green);

  background:
    rgba(16,185,129,.09);

  border:
    1px solid
    rgba(16,185,129,.2);
}

.error-message {
  color: var(--red);

  background:
    rgba(239,68,68,.08);

  border:
    1px solid
    rgba(239,68,68,.18);
}

.error-message button {
  margin-left: auto;

  border: 0;

  background: transparent;

  color: inherit;

  cursor: pointer;

  display: flex;
}

.profile-grid {
  display: grid;

  grid-template-columns:
    1.25fr .75fr;

  gap: 17px;
}

.profile-card {
  padding: 21px;

  border-radius: 18px;

  background: var(--card);

  border: 1px solid var(--border);

  margin-bottom: 17px;

  transition: .2s;

  box-sizing: border-box;
}

.profile-card:hover {
  box-shadow:
    0 8px 28px
    rgba(30,41,59,.05);
}

.profile-card-title {
  display: flex;
  align-items: center;

  gap: 10px;

  margin-bottom: 20px;
}

.profile-card-title h3 {
  margin: 0;

  font-size: 14px;

  font-weight: 800;

  color: var(--text);
}

.profile-card-title span {
  display: block;

  color: var(--muted);

  font-size: 8px;

  margin-top: 3px;
}

.title-icon {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  border-radius: 10px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: var(--primary);

  background: var(--hover);
}

.title-icon.green {
  color: var(--green);
}

.title-icon.purple {
  color: var(--purple);
}

.info-grid {
  display: grid;

  grid-template-columns:
    1fr 1fr;

  gap: 19px 15px;
}

.info-item {
  display: flex;

  align-items: flex-start;

  gap: 10px;

  min-width: 0;
}

.info-icon {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  border-radius: 9px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: var(--hover);

  color: var(--primary);
}

.info-content {
  min-width: 0;
}

.info-label {
  color: var(--muted);

  font-size: 8px;

  margin-bottom: 4px;
}

.info-value {
  color: var(--text);

  font-size: 11px;

  font-weight: 750;

  word-break: break-word;
}

.financial-profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.financial-value-card {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 12px;
  border-radius: 13px;
  background: var(--hover);
  border: 1px solid var(--border);
}

.financial-value-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--card);
}

.financial-value-card.green .financial-value-icon {
  color: var(--green);
}

.financial-value-card.red .financial-value-icon {
  color: var(--red);
}

.financial-value-card.blue .financial-value-icon {
  color: var(--primary);
}

.financial-value-card.purple .financial-value-icon {
  color: var(--purple);
}

.financial-value-content {
  min-width: 0;
}

.financial-value-content span {
  display: block;
  color: var(--muted);
  font-size: 8px;
  margin-bottom: 3px;
}

.financial-value-content strong {
  display: block;
  color: var(--text);
  font-size: 13px;
  font-weight: 850;
  overflow-wrap: anywhere;
}

.financial-income-full {
  grid-column: 1 / -1;
}

.financial-mini-note {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 12px;
  border-radius: 11px;
  background: var(--hover);
  border: 1px solid var(--border);
}

.financial-mini-note span {
  color: var(--muted);
  font-size: 8px;
}

.financial-mini-note strong {
  color: var(--text);
  font-size: 10px;
}

.income-box {
  display: flex;

  align-items: center;

  gap: 12px;

  padding: 15px;

  border-radius: 13px;

  background:
    linear-gradient(
      135deg,
      rgba(16,185,129,.08),
      rgba(56,130,246,.05)
    );

  border:
    1px solid
    rgba(16,185,129,.15);
}

.income-icon {
  width: 40px;
  height: 40px;

  flex-shrink: 0;

  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: center;

  background:
    rgba(16,185,129,.12);

  color: var(--green);
}

.income-content {
  min-width: 0;
}

.income-label {
  color: var(--muted);

  font-size: 8px;

  margin-bottom: 3px;
}

.income-value {
  color: var(--text);

  font-size: 18px;

  font-weight: 850;
}

.income-badge {
  margin-left: auto;

  padding: 5px 8px;

  border-radius: 20px;

  color: var(--green);

  background:
    rgba(16,185,129,.1);

  font-size: 8px;

  font-weight: 800;
}

.preference-row {
  display: flex;

  justify-content: space-between;

  align-items: center;

  padding: 13px 0;

  border-bottom:
    1px solid var(--border);
}

.preference-row:last-child {
  border-bottom: 0;

  padding-bottom: 0;
}

.preference-left {
  display: flex;

  align-items: center;

  gap: 10px;

  min-width: 0;
}

.preference-icon {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  border-radius: 9px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: var(--hover);

  color: var(--purple);
}

.preference-title {
  color: var(--text);

  font-size: 10px;

  font-weight: 750;
}

.preference-sub {
  color: var(--muted);

  font-size: 8px;

  margin-top: 3px;
}

.profile-badge {
  color: var(--green);

  font-size: 9px;

  font-weight: 850;

  flex-shrink: 0;
}

.security-list {
  display: grid;

  gap: 10px;
}

.security-item {
  padding: 13px;

  border-radius: 12px;

  background: var(--hover);

  display: flex;

  justify-content: space-between;

  align-items: center;

  gap: 10px;
}

.security-left {
  display: flex;

  align-items: center;

  gap: 9px;

  min-width: 0;
}

.security-icon {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  border-radius: 9px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: var(--card);

  color: var(--primary);
}

.security-title {
  color: var(--text);

  font-size: 10px;

  font-weight: 750;
}

.security-sub {
  color: var(--muted);

  font-size: 8px;

  margin-top: 3px;
}

.security-action {
  border: 0;

  background: transparent;

  color: var(--primary);

  font-size: 9px;

  font-weight: 850;

  cursor: pointer;

  flex-shrink: 0;
}

.security-enabled {
  color: var(--muted);

  font-size: 8px;

  font-weight: 850;

  flex-shrink: 0;
}

.verified-icon {
  color: var(--green);

  flex-shrink: 0;
}

.twin-card {
  position: relative;

  overflow: hidden;

  padding: 20px;

  border-radius: 18px;

  color: white;

  background:
    linear-gradient(
      135deg,
      #4f46e5,
      #7c3aed
    );

  box-shadow:
    0 15px 35px
    rgba(79,70,229,.18);
}

.twin-card::after {
  content: "";

  position: absolute;

  width: 150px;
  height: 150px;

  right: -60px;
  bottom: -75px;

  border-radius: 50%;

  border:
    1px solid
    rgba(255,255,255,.15);

  box-shadow:
    0 0 0 30px
    rgba(255,255,255,.04);
}

.twin-top {
  position: relative;

  z-index: 2;

  display: flex;
  align-items: center;

  gap: 8px;

  font-size: 8px;

  font-weight: 900;

  letter-spacing: .1em;
}

.twin-icon {
  width: 30px;
  height: 30px;

  border-radius: 9px;

  display: flex;
  align-items: center;
  justify-content: center;

  background:
    rgba(255,255,255,.13);
}

.twin-card h3 {
  position: relative;

  z-index: 2;

  margin: 17px 0 6px;

  font-size: 16px;

  font-weight: 800;
}

.twin-card p {
  position: relative;

  z-index: 2;

  margin: 0;

  max-width: 430px;

  color:
    rgba(255,255,255,.78);

  font-size: 9px;

  line-height: 1.6;
}

.twin-stats {
  position: relative;

  z-index: 2;

  display: grid;

  grid-template-columns:
    1fr 1fr;

  gap: 10px;

  margin-top: 18px;
}

.twin-stat {
  padding: 10px;

  border-radius: 10px;

  background:
    rgba(255,255,255,.09);
}

.twin-stat span {
  display: block;

  color:
    rgba(255,255,255,.65);

  font-size: 7px;

  margin-bottom: 4px;
}

.twin-stat strong {
  font-size: 11px;
}

.profile-overlay {
  position: fixed;

  inset: 0;

  z-index: 3000;

  display: flex;

  align-items: center;
  justify-content: center;

  padding: 20px;

  background:
    rgba(2,8,20,.66);

  backdrop-filter: blur(8px);

  box-sizing: border-box;
}

.profile-modal {
  width: 100%;

  max-width: 510px;

  max-height: 90vh;

  overflow-y: auto;

  padding: 23px;

  border-radius: 20px;

  background: var(--card);

  border: 1px solid var(--border);

  box-shadow:
    0 30px 80px
    rgba(0,0,0,.3);

  box-sizing: border-box;
}

.password-modal {
  max-width: 450px;
}

.modal-heading {
  display: flex;

  justify-content: space-between;

  align-items: center;

  margin-bottom: 21px;

  gap: 15px;
}

.modal-kicker {
  color: var(--primary);

  font-size: 7px;

  font-weight: 900;

  letter-spacing: .12em;

  margin-bottom: 4px;
}

.modal-heading h3 {
  margin: 0;

  color: var(--text);

  font-size: 18px;

  font-weight: 800;
}

.modal-close {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  display: flex;

  align-items: center;
  justify-content: center;

  border: 0;

  border-radius: 9px;

  background: var(--hover);

  color: var(--muted);

  cursor: pointer;
}

.modal-close:disabled {
  opacity: .5;

  cursor: not-allowed;
}

.profile-form {
  display: grid;

  gap: 12px;
}

.profile-form-group {
  display: grid;

  gap: 6px;
}

.profile-form-group label {
  color: var(--muted);

  font-size: 9px;

  font-weight: 750;
}

.profile-form-group input {
  width: 100%;

  height: 41px;

  box-sizing: border-box;

  border:
    1px solid var(--border);

  border-radius: 10px;

  background: var(--input);

  color: var(--text);

  outline: none;

  padding: 0 11px;

  font-size: 11px;
}

.profile-form-group input:focus {
  border-color: var(--primary);
}

.profile-form-group input:disabled {
  opacity: .6;

  cursor: not-allowed;
}

.password-input-wrapper {
  position: relative;
}

.password-input-wrapper input {
  padding-right: 42px;
}

.password-eye {
  position: absolute;

  right: 10px;

  top: 50%;

  transform: translateY(-50%);

  border: 0;

  background: transparent;

  color: var(--muted);

  cursor: pointer;

  display: flex;
}

.password-tip {
  display: flex;

  align-items: center;

  gap: 7px;

  padding: 10px;

  border-radius: 10px;

  background: var(--hover);

  color: var(--muted);

  font-size: 8px;
}

.modal-actions {
  display: flex;

  justify-content: flex-end;

  gap: 9px;

  margin-top: 8px;
}

.modal-cancel {
  padding: 10px 15px;

  border-radius: 9px;

  border:
    1px solid var(--border);

  background: transparent;

  color: var(--text);

  cursor: pointer;

  font-size: 10px;

  font-weight: 700;
}

.modal-save,
.primary-btn {
  display: inline-flex;

  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 10px 16px;

  border-radius: 9px;

  border: 0;

  background:
    linear-gradient(
      135deg,
      #3882f6,
      #6366f1
    );

  color: white;

  cursor: pointer;

  font-size: 10px;

  font-weight: 800;
}

.modal-save:disabled {
  opacity: .6;

  cursor: not-allowed;
}

.profile-loading {
  min-height: 400px;

  display: flex;

  flex-direction: column;

  align-items: center;
  justify-content: center;

  gap: 10px;

  color: var(--muted);

  font-size: 11px;
}

.profile-error-card {
  max-width: 450px;

  margin: 70px auto;

  padding: 30px;

  text-align: center;

  border-radius: 18px;

  background: var(--card);

  border: 1px solid var(--border);

  box-sizing: border-box;
}

.profile-error-icon {
  width: 64px;
  height: 64px;

  margin: 0 auto;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 18px;

  color: #ef4444;

  background:
    rgba(239,68,68,.08);
}

.profile-error-card h3 {
  color: var(--text);

  margin: 13px 0 5px;

  font-size: 18px;
}

.profile-error-card p {
  color: var(--muted);

  font-size: 10px;

  margin-bottom: 18px;
}

.spin {
  animation:
    profileSpin 1s linear infinite;
}

@keyframes profileSpin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 850px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .profile-header {
    padding: 20px;

    display: flex;

    flex-direction: column;
  }

  .profile-main {
    align-items: flex-start;
  }

  .profile-avatar {
    width: 62px;
    height: 62px;

    border-radius: 18px;

    font-size: 21px;
  }

  .profile-name {
    font-size: 20px;
  }

  .profile-edit-btn {
    position: relative;

    right: auto;
    top: auto;

    margin-top: 18px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .financial-profile-grid {
    grid-template-columns: 1fr;
  }

  .financial-income-full,
  .financial-mini-note {
    grid-column: auto;
  }

  .twin-stats {
    grid-template-columns: 1fr;
  }

  .security-item {
    align-items: flex-start;
  }

  .profile-modal {
    padding: 18px;
  }
}

@media (max-width: 420px) {
  .profile-main {
    gap: 12px;
  }

  .profile-avatar {
    width: 54px;
    height: 54px;

    font-size: 18px;
  }

  .profile-name {
    font-size: 18px;
  }

  .profile-email {
    max-width: 200px;

    overflow-wrap: anywhere;
  }

  .financial-profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.financial-value-card {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 12px;
  border-radius: 13px;
  background: var(--hover);
  border: 1px solid var(--border);
}

.financial-value-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--card);
}

.financial-value-card.green .financial-value-icon {
  color: var(--green);
}

.financial-value-card.red .financial-value-icon {
  color: var(--red);
}

.financial-value-card.blue .financial-value-icon {
  color: var(--primary);
}

.financial-value-card.purple .financial-value-icon {
  color: var(--purple);
}

.financial-value-content {
  min-width: 0;
}

.financial-value-content span {
  display: block;
  color: var(--muted);
  font-size: 8px;
  margin-bottom: 3px;
}

.financial-value-content strong {
  display: block;
  color: var(--text);
  font-size: 13px;
  font-weight: 850;
  overflow-wrap: anywhere;
}

.financial-income-full {
  grid-column: 1 / -1;
}

.financial-mini-note {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 12px;
  border-radius: 11px;
  background: var(--hover);
  border: 1px solid var(--border);
}

.financial-mini-note span {
  color: var(--muted);
  font-size: 8px;
}

.financial-mini-note strong {
  color: var(--text);
  font-size: 10px;
}

.income-box {
    align-items: flex-start;
  }

  .income-badge {
    margin-left: auto;
  }
}

`;

export default Profile;