import React, { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  ShieldCheck,
  Palette,
  Sparkles,
  Globe,
  IndianRupee,
  Lock,
  Smartphone,
  Check,
  Moon,
  Sun,
  Trash2,
  X,
  Loader2,
  Save,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

const Settings = () => {
  const { darkMode, setDarkMode } = useOutletContext();

  const [activeTab, setActiveTab] = useState("General");

  const [settings, setSettings] = useState({
    language: "English",
    currency: "INR",
    aiEnabled: true,
    compactView: false,
    theme: darkMode ? "dark" : "light",

    notifications: {
      transactions: true,
      budget: true,
      goals: true,
      ai: true,
      marketing: false,
    },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [deleteSaving, setDeleteSaving] = useState(false);

  const tabs = [
    {
      name: "General",
      icon: SettingsIcon,
    },
    {
      name: "Notifications",
      icon: Bell,
    },
    {
      name: "Security",
      icon: ShieldCheck,
    },
    {
      name: "Appearance",
      icon: Palette,
    },
  ];

  // ============================================================
  // TOKEN
  // ============================================================

  const getToken = () => {
    return (
      localStorage.getItem("finova_token") ||
      sessionStorage.getItem("finova_token") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("token")
    );
  };

  const getHeaders = () => {
    const token = getToken();

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // ============================================================
  // LOAD SETTINGS
  // ============================================================

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Your session has expired. Please login again.");
        return;
      }

      const response = await axios.get(`${API_URL}/settings`, {
        headers: getHeaders(),
      });

      const data = response.data?.settings || {};

      setSettings({
        language: data.language || "English",
        currency: data.currency || "INR",
        aiEnabled:
          data.aiEnabled !== undefined
            ? data.aiEnabled
            : true,

        compactView:
          data.compactView !== undefined
            ? data.compactView
            : false,

        theme:
          data.theme ||
          (darkMode ? "dark" : "light"),

        notifications: {
          transactions:
            data.notifications?.transactions !== undefined
              ? data.notifications.transactions
              : true,

          budget:
            data.notifications?.budget !== undefined
              ? data.notifications.budget
              : true,

          goals:
            data.notifications?.goals !== undefined
              ? data.notifications.goals
              : true,

          ai:
            data.notifications?.ai !== undefined
              ? data.notifications.ai
              : true,

          marketing:
            data.notifications?.marketing !== undefined
              ? data.notifications.marketing
              : false,
        },
      });
    } catch (err) {
      console.error("Settings loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your settings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // ============================================================
  // SAVE SETTINGS
  // ============================================================

  const saveSettings = async (updatedSettings = settings) => {
    try {
      setSaving(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Your session has expired. Please login again.");
        return;
      }

      const response = await axios.put(
        `${API_URL}/settings`,
        updatedSettings,
        {
          headers: getHeaders(),
        }
      );

      const saved = response.data?.settings;

      if (saved) {
        setSettings({
          language: saved.language,
          currency: saved.currency,
          aiEnabled: saved.aiEnabled,
          compactView: saved.compactView,
          theme: saved.theme,
          notifications: {
            ...settings.notifications,
            ...saved.notifications,
          },
        });
      }

      setMessage("Settings saved successfully.");

      setTimeout(() => {
        setMessage("");
      }, 2500);
    } catch (err) {
      console.error("Settings save error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // UPDATE ONE SETTING
  // ============================================================

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // ============================================================
  // UPDATE NOTIFICATION
  // ============================================================

  const updateNotification = (key) => {
    setSettings((previous) => ({
      ...previous,

      notifications: {
        ...previous.notifications,
        [key]: !previous.notifications[key],
      },
    }));
  };

  // ============================================================
  // THEME
  // ============================================================

  const changeTheme = async (theme) => {
    const isDark = theme === "dark";

    setDarkMode(isDark);

    localStorage.setItem(
      "finova-theme",
      theme
    );

    localStorage.setItem(
      "theme",
      theme
    );

    const updated = {
      ...settings,
      theme,
    };

    setSettings(updated);

    await saveSettings(updated);
  };

  // ============================================================
  // PASSWORD
  // ============================================================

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
      passwordForm.newPassword.length < 6
    ) {
      setError(
        "New password must contain at least 6 characters."
      );
      return;
    }

    if (
      passwordForm.newPassword !==
      passwordForm.confirmPassword
    ) {
      setError(
        "New password and confirmation password do not match."
      );
      return;
    }

    try {
      setPasswordSaving(true);

      const token = getToken();

      if (!token) {
        setError(
          "Your session has expired. Please login again."
        );
        return;
      }

      await axios.put(
        `${API_URL}/auth/change-password`,
        {
          currentPassword:
            passwordForm.currentPassword,

          newPassword:
            passwordForm.newPassword,
        },
        {
          headers: getHeaders(),
        }
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPassword(false);

      setMessage(
        "Password changed successfully."
      );

      setTimeout(() => {
        setMessage("");
      }, 2500);
    } catch (err) {
      console.error(
        "Password change error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to change password."
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  // ============================================================
  // DELETE ACCOUNT
  // ============================================================

  const deleteAccount = async () => {
    try {
      setDeleteSaving(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError(
          "Your session has expired. Please login again."
        );
        return;
      }

      await axios.delete(
        `${API_URL}/auth/delete-account`,
        {
          headers: getHeaders(),
        }
      );

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("finova-theme");
      localStorage.removeItem("theme");

      window.location.href = "/login";
    } catch (err) {
      console.error(
        "Delete account error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to delete your account."
      );
    } finally {
      setDeleteSaving(false);
    }
  };

  // ============================================================
  // TOGGLE
  // ============================================================

  const Toggle = ({
    checked,
    onChange,
    disabled = false,
  }) => {
    return (
      <button
        type="button"
        className={`setting-toggle ${
          checked ? "on" : ""
        }`}
        onClick={onChange}
        disabled={disabled}
        aria-label="Toggle setting"
      >
        <span />
      </button>
    );
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div
        className={`settings-page ${
          darkMode ? "dark" : "light"
        }`}
      >
        <style>{settingsStyles}</style>

        <div className="settings-loading">
          <Loader2
            size={30}
            className="settings-spin"
          />

          <span>
            Loading your settings...
          </span>
        </div>
      </div>
    );
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <div
      className={`settings-page ${
        darkMode ? "dark" : "light"
      }`}
    >
      <style>{settingsStyles}</style>

      <div className="settings-container">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="settings-hero">

          <div className="settings-hero-decoration" />

          <div className="settings-hero-content">

            <div className="settings-eyebrow">
              <SettingsIcon size={13} />
              FINOVA SETTINGS
            </div>

            <h1>
              Settings
            </h1>

            <p>
              Customize Finova to match the way
              you manage your money.
            </p>

          </div>

          <div className="settings-hero-icon">
            <SettingsIcon size={25} />
          </div>

        </div>

        {/* =====================================================
            MESSAGES
        ===================================================== */}

        {message && (
          <div className="settings-message success">
            <Check size={16} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="settings-message error">
            <AlertTriangle size={16} />

            <span>{error}</span>

            <button
              onClick={() => setError("")}
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* =====================================================
            MAIN
        ===================================================== */}

        <div className="settings-layout">

          {/* ===================================================
              TABS
          =================================================== */}

          <aside className="settings-tabs">

            <div className="tabs-label">
              SETTINGS
            </div>

            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.name}
                  className={`settings-tab ${
                    activeTab === tab.name
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    setActiveTab(tab.name)
                  }
                >
                  <span className="tab-icon">
                    <Icon size={17} />
                  </span>

                  <span>
                    {tab.name}
                  </span>
                </button>
              );
            })}

            <div className="settings-side-note">
              <Sparkles size={15} />

              <div>
                <strong>
                  Finova AI
                </strong>

                <span>
                  Personalize your
                  financial experience.
                </span>
              </div>
            </div>

          </aside>

          {/* ===================================================
              CONTENT
          =================================================== */}

          <main className="settings-content">

            {/* =================================================
                GENERAL
            ================================================= */}

            {activeTab === "General" && (
              <>
                <section className="settings-card">

                  <div className="card-heading">

                    <div className="card-heading-icon blue">
                      <SettingsIcon size={17} />
                    </div>

                    <div>
                      <h2>
                        General Preferences
                      </h2>

                      <p>
                        Manage your basic Finova
                        preferences.
                      </p>
                    </div>

                  </div>

                  {/* LANGUAGE */}

                  <div className="settings-row">

                    <div className="settings-row-left">

                      <div className="settings-icon">
                        <Globe size={17} />
                      </div>

                      <div>
                        <div className="settings-row-title">
                          Language
                        </div>

                        <div className="settings-row-desc">
                          Choose the language
                          used throughout Finova.
                        </div>
                      </div>

                    </div>

                    <select
                      className="settings-select"
                      value={settings.language}
                      onChange={(e) =>
                        updateSetting(
                          "language",
                          e.target.value
                        )
                      }
                    >
                      <option value="English">
                        English
                      </option>

                      <option value="Hindi">
                        Hindi
                      </option>

                      <option value="Marathi">
                        Marathi
                      </option>
                    </select>

                  </div>

                  {/* CURRENCY */}

                  <div className="settings-row">

                    <div className="settings-row-left">

                      <div className="settings-icon green">
                        <IndianRupee size={17} />
                      </div>

                      <div>
                        <div className="settings-row-title">
                          Currency
                        </div>

                        <div className="settings-row-desc">
                          Currency used for
                          financial calculations.
                        </div>
                      </div>

                    </div>

                    <select
                      className="settings-select"
                      value={settings.currency}
                      onChange={(e) =>
                        updateSetting(
                          "currency",
                          e.target.value
                        )
                      }
                    >
                      <option value="INR">
                        INR — ₹
                      </option>

                      <option value="USD">
                        USD — $
                      </option>

                      <option value="EUR">
                        EUR — €
                      </option>
                    </select>

                  </div>

                  {/* AI */}

                  <div className="settings-row">

                    <div className="settings-row-left">

                      <div className="settings-icon purple">
                        <Sparkles size={17} />
                      </div>

                      <div>
                        <div className="settings-row-title">
                          Finova AI
                        </div>

                        <div className="settings-row-desc">
                          Enable personalized
                          financial recommendations.
                        </div>
                      </div>

                    </div>

                    <Toggle
                      checked={
                        settings.aiEnabled
                      }
                      onChange={() => {
                        updateSetting(
                          "aiEnabled",
                          !settings.aiEnabled
                        );
                      }}
                    />

                  </div>

                </section>

                {/* SAVE */}

                <SaveButton
                  saving={saving}
                  onClick={() =>
                    saveSettings()
                  }
                />
              </>
            )}

            {/* =================================================
                NOTIFICATIONS
            ================================================= */}

            {activeTab === "Notifications" && (
              <>
                <section className="settings-card">

                  <div className="card-heading">

                    <div className="card-heading-icon blue">
                      <Bell size={17} />
                    </div>

                    <div>
                      <h2>
                        Notifications
                      </h2>

                      <p>
                        Choose which financial
                        notifications you receive.
                      </p>
                    </div>

                  </div>

                  {[
                    [
                      "transactions",
                      "Transaction Alerts",
                      "Get notified when transactions are added.",
                    ],

                    [
                      "budget",
                      "Budget Alerts",
                      "Know when you are approaching budget limits.",
                    ],

                    [
                      "goals",
                      "Goal Reminders",
                      "Receive reminders about your savings goals.",
                    ],

                    [
                      "ai",
                      "AI Insights",
                      "Receive personalized financial insights.",
                    ],

                    [
                      "marketing",
                      "Product Updates",
                      "Receive news about new Finova features.",
                    ],
                  ].map(
                    ([
                      key,
                      title,
                      description,
                    ]) => (
                      <div
                        className="settings-row"
                        key={key}
                      >

                        <div className="settings-row-left">

                          <div className="settings-icon">
                            <Bell size={17} />
                          </div>

                          <div>
                            <div className="settings-row-title">
                              {title}
                            </div>

                            <div className="settings-row-desc">
                              {description}
                            </div>
                          </div>

                        </div>

                        <Toggle
                          checked={
                            settings
                              .notifications[key]
                          }
                          onChange={() =>
                            updateNotification(
                              key
                            )
                          }
                        />

                      </div>
                    )
                  )}

                </section>

                <SaveButton
                  saving={saving}
                  onClick={() =>
                    saveSettings()
                  }
                />
              </>
            )}

            {/* =================================================
                SECURITY
            ================================================= */}

            {activeTab === "Security" && (
              <>
                <section className="settings-card">

                  <div className="card-heading">

                    <div className="card-heading-icon blue">
                      <ShieldCheck size={17} />
                    </div>

                    <div>
                      <h2>
                        Account Security
                      </h2>

                      <p>
                        Keep your Finova account
                        safe and protected.
                      </p>
                    </div>

                  </div>

                  {/* PASSWORD */}

                  <div className="security-action">

                    <div className="settings-row-left">

                      <div className="settings-icon">
                        <Lock size={17} />
                      </div>

                      <div>
                        <div className="settings-row-title">
                          Password
                        </div>

                        <div className="settings-row-desc">
                          Update your account
                          password regularly.
                        </div>
                      </div>

                    </div>

                    <button
                      className="security-button"
                      onClick={() => {
                        setError("");
                        setShowPassword(true);
                      }}
                    >
                      Change Password
                    </button>

                  </div>

                  {/* 2FA */}

                  <div className="security-action">

                    <div className="settings-row-left">

                      <div className="settings-icon purple">
                        <ShieldCheck size={17} />
                      </div>

                      <div>
                        <div className="settings-row-title">
                          Two-Factor Authentication
                        </div>

                        <div className="settings-row-desc">
                          Add another layer of
                          account protection.
                        </div>
                      </div>

                    </div>

                    <span className="security-status">
                      Not Configured
                    </span>

                  </div>

                  {/* LOGIN ACTIVITY */}

                  <div className="security-action">

                    <div className="settings-row-left">

                      <div className="settings-icon">
                        <Smartphone size={17} />
                      </div>

                      <div>
                        <div className="settings-row-title">
                          Login Activity
                        </div>

                        <div className="settings-row-desc">
                          Review your recent
                          account activity.
                        </div>
                      </div>

                    </div>

                    <button
                      className="security-button"
                      onClick={() =>
                        setMessage(
                          "Login activity tracking will be available in a future Finova update."
                        )
                      }
                    >
                      View Activity
                    </button>

                  </div>

                  {/* EMAIL */}

                  <div className="security-action">

                    <div className="settings-row-left">

                      <div className="settings-icon green">
                        <Check size={17} />
                      </div>

                      <div>
                        <div className="settings-row-title">
                          Email Verification
                        </div>

                        <div className="settings-row-desc">
                          Your registered email
                          is associated with your account.
                        </div>
                      </div>

                    </div>

                    <span className="verified-status">
                      Verified
                    </span>

                  </div>

                </section>

                {/* DELETE */}

                <section className="settings-card danger-card">

                  <div className="danger-heading">

                    <div className="danger-icon">
                      <Trash2 size={17} />
                    </div>

                    <div>
                      <h2>
                        Delete Account
                      </h2>

                      <p>
                        Permanently remove your
                        Finova account and data.
                      </p>
                    </div>

                  </div>

                  <div className="danger-warning">
                    <AlertTriangle size={15} />

                    <span>
                      This action is permanent and
                      cannot be undone.
                    </span>
                  </div>

                  <button
                    className="delete-button"
                    onClick={() => {
                      setError("");
                      setShowDelete(true);
                    }}
                  >
                    <Trash2 size={14} />
                    Delete Account
                  </button>

                </section>
              </>
            )}

            {/* =================================================
                APPEARANCE
            ================================================= */}

            {activeTab === "Appearance" && (
              <>
                <section className="settings-card">

                  <div className="card-heading">

                    <div className="card-heading-icon purple">
                      <Palette size={17} />
                    </div>

                    <div>
                      <h2>
                        Appearance
                      </h2>

                      <p>
                        Choose how Finova looks
                        across your dashboard.
                      </p>
                    </div>

                  </div>

                  <div className="theme-options">

                    {/* LIGHT */}

                    <button
                      type="button"
                      className={`theme-option ${
                        !darkMode
                          ? "selected"
                          : ""
                      }`}
                      onClick={() =>
                        changeTheme("light")
                      }
                    >

                      <div className="theme-preview light-preview">

                        <div className="preview-header">
                          <div />
                          <div />
                          <div />
                        </div>

                        <div className="preview-body">

                          <div className="preview-sidebar">

                            <span />
                            <span />
                            <span />
                            <span />

                          </div>

                          <div className="preview-content">

                            <div className="preview-title" />

                            <div className="preview-cards">

                              <span />
                              <span />
                              <span />

                            </div>

                            <div className="preview-large" />

                          </div>

                        </div>

                      </div>

                      <div className="theme-label">

                        <Sun size={14} />

                        <span>
                          Light Mode
                        </span>

                      </div>

                      <div className="theme-description">
                        Clean, soft and friendly
                      </div>

                      {!darkMode && (
                        <div className="theme-check">
                          <Check size={13} />
                        </div>
                      )}

                    </button>

                    {/* DARK */}

                    <button
                      type="button"
                      className={`theme-option ${
                        darkMode
                          ? "selected"
                          : ""
                      }`}
                      onClick={() =>
                        changeTheme("dark")
                      }
                    >

                      <div className="theme-preview dark-preview">

                        <div className="preview-header">
                          <div />
                          <div />
                          <div />
                        </div>

                        <div className="preview-body">

                          <div className="preview-sidebar">

                            <span />
                            <span />
                            <span />
                            <span />

                          </div>

                          <div className="preview-content">

                            <div className="preview-title" />

                            <div className="preview-cards">

                              <span />
                              <span />
                              <span />

                            </div>

                            <div className="preview-large" />

                          </div>

                        </div>

                      </div>

                      <div className="theme-label">

                        <Moon size={14} />

                        <span>
                          Dark Mode
                        </span>

                      </div>

                      <div className="theme-description">
                        Modern, professional and focused
                      </div>

                      {darkMode && (
                        <div className="theme-check">
                          <Check size={13} />
                        </div>
                      )}

                    </button>

                  </div>

                  {/* COMPACT */}

                  <div className="compact-setting">

                    <div className="settings-row-left">

                      <div className="settings-icon">
                        <SettingsIcon size={17} />
                      </div>

                      <div>
                        <div className="settings-row-title">
                          Compact View
                        </div>

                        <div className="settings-row-desc">
                          Reduce spacing between
                          dashboard elements.
                        </div>
                      </div>

                    </div>

                    <Toggle
                      checked={
                        settings.compactView
                      }
                      onChange={() =>
                        updateSetting(
                          "compactView",
                          !settings.compactView
                        )
                      }
                    />

                  </div>

                </section>

                <SaveButton
                  saving={saving}
                  onClick={() =>
                    saveSettings()
                  }
                />
              </>
            )}

          </main>

        </div>
      </div>

      {/* =======================================================
          PASSWORD MODAL
      ======================================================= */}

      {showPassword && (
        <div
          className="settings-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !passwordSaving
            ) {
              setShowPassword(false);
            }
          }}
        >

          <div className="settings-modal">

            <div className="modal-head">

              <div>
                <div className="modal-kicker">
                  ACCOUNT SECURITY
                </div>

                <h3>
                  Change Password
                </h3>
              </div>

              <button
                className="modal-close"
                onClick={() =>
                  setShowPassword(false)
                }
                disabled={passwordSaving}
              >
                <X size={16} />
              </button>

            </div>

            <form
              className="password-form"
              onSubmit={changePassword}
            >

              <label>
                Current Password

                <input
                  type="password"
                  value={
                    passwordForm.currentPassword
                  }
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword:
                        e.target.value,
                    })
                  }
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />
              </label>

              <label>
                New Password

                <input
                  type="password"
                  value={
                    passwordForm.newPassword
                  }
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword:
                        e.target.value,
                    })
                  }
                  placeholder="Enter new password"
                  autoComplete="new-password"
                />
              </label>

              <label>
                Confirm New Password

                <input
                  type="password"
                  value={
                    passwordForm.confirmPassword
                  }
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword:
                        e.target.value,
                    })
                  }
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                />
              </label>

              <div className="password-tip">
                <ShieldCheck size={15} />

                <span>
                  Use at least 6 characters for
                  your new password.
                </span>
              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() =>
                    setShowPassword(false)
                  }
                  disabled={passwordSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-button"
                  disabled={passwordSaving}
                >
                  {passwordSaving ? (
                    <>
                      <Loader2
                        size={14}
                        className="settings-spin"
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

      {/* =======================================================
          DELETE MODAL
      ======================================================= */}

      {showDelete && (
        <div
          className="settings-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !deleteSaving
            ) {
              setShowDelete(false);
            }
          }}
        >

          <div className="settings-modal delete-modal">

            <div className="delete-modal-icon">
              <AlertTriangle size={24} />
            </div>

            <div className="delete-modal-content">

              <h3>
                Delete your account?
              </h3>

              <p>
                This will permanently delete
                your Finova account and associated
                settings. This action cannot be
                undone.
              </p>

            </div>

            <div className="modal-actions">

              <button
                className="cancel-button"
                onClick={() =>
                  setShowDelete(false)
                }
                disabled={deleteSaving}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-button"
                onClick={deleteAccount}
                disabled={deleteSaving}
              >
                {deleteSaving ? (
                  <>
                    <Loader2
                      size={14}
                      className="settings-spin"
                    />

                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    Delete Account
                  </>
                )}
              </button>

            </div>

          </div>

        </div>
      )}
    </div>
  );
};

// ============================================================
// SAVE BUTTON
// ============================================================

const SaveButton = ({
  saving,
  onClick,
}) => {
  return (
    <div className="save-bar">

      <div className="save-hint">
        <Check size={14} />

        <span>
          Your changes are saved to your
          Finova account.
        </span>
      </div>

      <button
        className="save-settings-button"
        onClick={onClick}
        disabled={saving}
      >
        {saving ? (
          <>
            <Loader2
              size={14}
              className="settings-spin"
            />

            Saving...
          </>
        ) : (
          <>
            <Save size={14} />

            Save Changes
          </>
        )}
      </button>

    </div>
  );
};

// ============================================================
// STYLES
// ============================================================

const settingsStyles = `
.settings-page {
  --primary: #3882f6;
  --primary2: #6366f1;
  --purple: #8b5cf6;
  --green: #10b981;
  --red: #ef4444;

  width: 100%;
  min-height: 100%;
  color: var(--text);
  box-sizing: border-box;
}

.settings-page.dark {
  --page: #081120;
  --card: #0f1b2d;
  --card2: #111f34;
  --border: #1c3049;
  --text: #f8fafc;
  --muted: #91a4bd;
  --soft: #62758e;
  --hover: #15263d;
  --input: #0c1a2e;
  --header: linear-gradient(
    135deg,
    #101b38,
    #171631
  );
}

.settings-page.light {
  --page: #f7f9fd;
  --card: #ffffff;
  --card2: #ffffff;
  --border: #e3e9f3;
  --text: #172554;
  --muted: #64748b;
  --soft: #94a3b8;
  --hover: #f2f5ff;
  --input: #f8faff;
  --header: linear-gradient(
    135deg,
    #ffffff,
    #f1efff
  );
}

.settings-page,
.settings-page * {
  box-sizing: border-box;
}

.settings-container {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
}

/* ============================================================
   LOADING
============================================================ */

.settings-loading {
  min-height: 500px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 12px;

  color: var(--muted);
  font-size: 11px;
}

.settings-spin {
  animation: settingsSpin 1s linear infinite;
}

@keyframes settingsSpin {
  to {
    transform: rotate(360deg);
  }
}

/* ============================================================
   HERO
============================================================ */

.settings-hero {
  position: relative;
  overflow: hidden;

  min-height: 155px;

  padding: 27px 29px;

  border-radius: 21px;

  background: var(--header);

  border: 1px solid var(--border);

  margin-bottom: 17px;

  display: flex;
  align-items: center;
  justify-content: space-between;
}

.settings-hero::after {
  content: "";

  position: absolute;

  width: 250px;
  height: 250px;

  right: -90px;
  top: -150px;

  border-radius: 50%;

  border: 1px solid
    rgba(99,102,241,.16);

  box-shadow:
    0 0 0 45px
      rgba(99,102,241,.035),
    0 0 0 90px
      rgba(99,102,241,.02);
}

.settings-hero-decoration {
  position: absolute;

  width: 120px;
  height: 120px;

  right: 120px;
  bottom: -85px;

  border-radius: 50%;

  background:
    rgba(56,130,246,.05);

  filter: blur(2px);
}

.settings-hero-content {
  position: relative;
  z-index: 2;
}

.settings-eyebrow {
  display: flex;
  align-items: center;
  gap: 6px;

  color: var(--primary);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .13em;

  margin-bottom: 7px;
}

.settings-hero h1 {
  margin: 0 0 6px;

  color: var(--text);

  font-size: 27px;
  line-height: 1;

  font-weight: 850;

  letter-spacing: -.7px;
}

.settings-hero p {
  margin: 0;

  color: var(--muted);

  font-size: 10px;

  line-height: 1.6;
}

.settings-hero-icon {
  position: relative;
  z-index: 3;

  width: 58px;
  height: 58px;

  border-radius: 17px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: white;

  background:
    linear-gradient(
      135deg,
      #3882f6,
      #6366f1
    );

  box-shadow:
    0 15px 35px
      rgba(79,70,229,.2);
}

/* ============================================================
   MESSAGES
============================================================ */

.settings-message {
  min-height: 42px;

  display: flex;
  align-items: center;
  gap: 8px;

  padding: 10px 13px;

  border-radius: 11px;

  margin-bottom: 15px;

  font-size: 10px;
  font-weight: 750;
}

.settings-message.success {
  color: var(--green);

  background:
    rgba(16,185,129,.08);

  border:
    1px solid
      rgba(16,185,129,.18);
}

.settings-message.error {
  color: var(--red);

  background:
    rgba(239,68,68,.08);

  border:
    1px solid
      rgba(239,68,68,.18);
}

.settings-message button {
  margin-left: auto;

  display: flex;

  border: 0;
  background: transparent;

  color: inherit;

  cursor: pointer;
}

/* ============================================================
   LAYOUT
============================================================ */

.settings-layout {
  display: grid;

  grid-template-columns:
    215px minmax(0,1fr);

  gap: 17px;

  align-items: start;
}

.settings-tabs {
  padding: 10px;

  border-radius: 18px;

  background: var(--card);

  border: 1px solid var(--border);

  position: sticky;
  top: 18px;
}

.tabs-label {
  padding: 8px 10px 7px;

  color: var(--soft);

  font-size: 7px;
  font-weight: 900;

  letter-spacing: .13em;
}

.settings-tab {
  width: 100%;
  height: 45px;

  display: flex;
  align-items: center;

  gap: 10px;

  padding: 0 10px;

  border: 0;
  border-radius: 11px;

  background: transparent;

  color: var(--muted);

  font-size: 10px;
  font-weight: 800;

  cursor: pointer;

  transition: .2s ease;

  text-align: left;
}

.settings-tab:hover {
  color: var(--text);
  background: var(--hover);
}

.settings-tab.active {
  color: white;

  background:
    linear-gradient(
      135deg,
      #3882f6,
      #6366f1
    );

  box-shadow:
    0 9px 23px
      rgba(56,130,246,.19);
}

.tab-icon {
  width: 31px;
  height: 31px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 9px;

  flex-shrink: 0;
}

.settings-tab.active .tab-icon {
  background:
    rgba(255,255,255,.13);
}

.settings-side-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;

  margin-top: 13px;

  padding: 12px;

  border-radius: 12px;

  background:
    linear-gradient(
      135deg,
      rgba(99,102,241,.09),
      rgba(56,130,246,.05)
    );

  border:
    1px solid
      rgba(99,102,241,.13);

  color: var(--purple);
}

.settings-side-note svg {
  flex-shrink: 0;
  margin-top: 1px;
}

.settings-side-note strong {
  display: block;

  color: var(--text);

  font-size: 9px;
  font-weight: 850;

  margin-bottom: 3px;
}

.settings-side-note span {
  display: block;

  color: var(--muted);

  font-size: 7px;

  line-height: 1.5;
}

/* ============================================================
   CARD
============================================================ */

.settings-card {
  padding: 22px;

  border-radius: 18px;

  background: var(--card);

  border: 1px solid var(--border);

  margin-bottom: 15px;
}

.card-heading {
  display: flex;
  align-items: center;

  gap: 11px;

  margin-bottom: 19px;
}

.card-heading-icon {
  width: 35px;
  height: 35px;

  flex-shrink: 0;

  border-radius: 10px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: var(--hover);

  color: var(--primary);
}

.card-heading-icon.purple {
  color: var(--purple);
}

.card-heading-icon.green {
  color: var(--green);
}

.card-heading h2 {
  margin: 0;

  color: var(--text);

  font-size: 14px;
  font-weight: 850;
}

.card-heading p {
  margin: 3px 0 0;

  color: var(--muted);

  font-size: 8px;
}

/* ============================================================
   ROW
============================================================ */

.settings-row {
  min-height: 67px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 18px;

  border-bottom: 1px solid var(--border);
}

.settings-row:last-child {
  border-bottom: 0;
}

.settings-row-left {
  display: flex;
  align-items: center;

  gap: 11px;

  min-width: 0;
}

.settings-icon {
  width: 38px;
  height: 38px;

  flex-shrink: 0;

  border-radius: 11px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: var(--hover);

  color: var(--primary);
}

.settings-icon.green {
  color: var(--green);
}

.settings-icon.purple {
  color: var(--purple);
}

.settings-row-title {
  color: var(--text);

  font-size: 10px;
  font-weight: 800;
}

.settings-row-desc {
  margin-top: 3px;

  color: var(--muted);

  font-size: 8px;

  line-height: 1.45;
}

.settings-select {
  min-width: 145px;
  height: 37px;

  padding: 0 11px;

  border: 1px solid var(--border);

  border-radius: 9px;

  background: var(--input);

  color: var(--text);

  outline: none;

  font-size: 9px;
  font-weight: 700;

  cursor: pointer;
}

.settings-select:focus {
  border-color: var(--primary);
}

/* ============================================================
   TOGGLE
============================================================ */

.setting-toggle {
  width: 43px;
  height: 24px;

  padding: 3px;

  flex-shrink: 0;

  border: 0;

  border-radius: 20px;

  background: #34445c;

  cursor: pointer;

  transition: .2s ease;
}

.settings-page.light .setting-toggle:not(.on) {
  background: #cbd5e1;
}

.setting-toggle span {
  display: block;

  width: 18px;
  height: 18px;

  border-radius: 50%;

  background: white;

  transition: .2s ease;
}

.setting-toggle.on {
  background:
    linear-gradient(
      135deg,
      #3882f6,
      #6366f1
    );
}

.setting-toggle.on span {
  transform: translateX(19px);
}

.setting-toggle:disabled {
  opacity: .5;
  cursor: not-allowed;
}

/* ============================================================
   SAVE BAR
============================================================ */

.save-bar {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 15px;

  margin-bottom: 15px;

  padding: 12px 2px;
}

.save-hint {
  display: flex;
  align-items: center;

  gap: 6px;

  color: var(--muted);

  font-size: 8px;
}

.save-hint svg {
  color: var(--green);
}

.save-settings-button {
  display: flex;
  align-items: center;

  gap: 7px;

  padding: 10px 15px;

  border: 0;

  border-radius: 9px;

  background:
    linear-gradient(
      135deg,
      #3882f6,
      #6366f1
    );

  color: white;

  font-size: 9px;
  font-weight: 850;

  cursor: pointer;

  box-shadow:
    0 8px 20px
      rgba(56,130,246,.16);
}

.save-settings-button:disabled {
  opacity: .6;
  cursor: not-allowed;
}

/* ============================================================
   SECURITY
============================================================ */

.security-action {
  min-height: 72px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 15px;

  border-bottom: 1px solid var(--border);
}

.security-action:last-child {
  border-bottom: 0;
}

.security-button {
  padding: 9px 12px;

  border: 1px solid var(--border);

  border-radius: 9px;

  background: var(--hover);

  color: var(--text);

  font-size: 8px;
  font-weight: 800;

  cursor: pointer;

  transition: .2s;
}

.security-button:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.security-status {
  color: var(--muted);

  font-size: 8px;
  font-weight: 800;
}

.verified-status {
  color: var(--green);

  font-size: 8px;
  font-weight: 850;
}

/* ============================================================
   DANGER
============================================================ */

.danger-card {
  border-color:
    rgba(239,68,68,.2);
}

.danger-heading {
  display: flex;
  align-items: center;

  gap: 11px;

  margin-bottom: 14px;
}

.danger-icon {
  width: 35px;
  height: 35px;

  border-radius: 10px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: var(--red);

  background:
    rgba(239,68,68,.08);
}

.danger-heading h2 {
  margin: 0;

  color: var(--red);

  font-size: 14px;
  font-weight: 850;
}

.danger-heading p {
  margin: 3px 0 0;

  color: var(--muted);

  font-size: 8px;
}

.danger-warning {
  display: flex;
  align-items: center;

  gap: 7px;

  padding: 9px 10px;

  border-radius: 9px;

  color: var(--red);

  background:
    rgba(239,68,68,.06);

  font-size: 8px;

  margin-bottom: 12px;
}

.delete-button {
  display: inline-flex;
  align-items: center;

  gap: 7px;

  padding: 10px 14px;

  border-radius: 9px;

  border: 1px solid
    rgba(239,68,68,.28);

  background:
    rgba(239,68,68,.07);

  color: var(--red);

  font-size: 9px;
  font-weight: 850;

  cursor: pointer;

  transition: .2s;
}

.delete-button:hover {
  background:
    rgba(239,68,68,.12);
}

/* ============================================================
   APPEARANCE
============================================================ */

.theme-options {
  display: grid;

  grid-template-columns:
    1fr 1fr;

  gap: 13px;
}

.theme-option {
  position: relative;

  padding: 13px;

  text-align: left;

  border: 1px solid var(--border);

  border-radius: 14px;

  background: var(--hover);

  color: var(--text);

  cursor: pointer;

  transition: .2s;
}

.theme-option:hover {
  transform: translateY(-1px);

  border-color:
    rgba(99,102,241,.5);
}

.theme-option.selected {
  border-color: #6366f1;

  box-shadow:
    0 0 0 2px
      rgba(99,102,241,.12);
}

.theme-preview {
  height: 118px;

  overflow: hidden;

  border-radius: 9px;

  margin-bottom: 11px;

  border: 1px solid var(--border);
}

.dark-preview {
  background: #081120;
}

.light-preview {
  background: #f5f7fb;
}

.preview-header {
  height: 19px;

  display: flex;
  align-items: center;
  justify-content: flex-end;

  gap: 4px;

  padding: 0 7px;

  background: rgba(255,255,255,.07);
}

.light-preview .preview-header {
  background: white;
}

.preview-header div {
  width: 5px;
  height: 5px;

  border-radius: 50%;

  background: #6366f1;
}

.preview-body {
  height: calc(100% - 19px);

  display: flex;
}

.preview-sidebar {
  width: 25%;

  padding: 12px 6px;

  background: rgba(255,255,255,.045);
}

.light-preview .preview-sidebar {
  background: white;
}

.preview-sidebar span {
  display: block;

  height: 5px;

  border-radius: 3px;

  margin-bottom: 8px;

  background:
    rgba(99,102,241,.35);
}

.light-preview .preview-sidebar span {
  background: #dfe6ff;
}

.preview-content {
  flex: 1;

  padding: 9px;
}

.preview-title {
  width: 50%;
  height: 6px;

  border-radius: 4px;

  margin-bottom: 8px;

  background:
    rgba(255,255,255,.55);
}

.light-preview .preview-title {
  background: #bfc9e8;
}

.preview-cards {
  display: flex;
  gap: 4px;

  margin-bottom: 7px;
}

.preview-cards span {
  flex: 1;

  height: 22px;

  border-radius: 5px;

  background:
    rgba(99,102,241,.34);
}

.light-preview .preview-cards span {
  background: #dfe6ff;
}

.preview-large {
  width: 100%;
  height: 30px;

  border-radius: 5px;

  background:
    rgba(56,130,246,.18);
}

.light-preview .preview-large {
  background: #eaf2ff;
}

.theme-label {
  display: flex;
  align-items: center;

  gap: 6px;

  font-size: 10px;
  font-weight: 850;
}

.theme-description {
  margin-top: 4px;

  color: var(--muted);

  font-size: 8px;
}

.theme-check {
  position: absolute;

  top: 9px;
  right: 9px;

  width: 23px;
  height: 23px;

  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background: #6366f1;

  color: white;
}

.compact-setting {
  min-height: 67px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-top: 17px;

  padding-top: 14px;

  border-top: 1px solid var(--border);
}

/* ============================================================
   MODALS
============================================================ */

.settings-overlay {
  position: fixed;

  inset: 0;

  z-index: 5000;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;

  background:
    rgba(2,8,20,.68);

  backdrop-filter:
    blur(8px);
}

.settings-modal {
  width: 100%;
  max-width: 450px;

  padding: 23px;

  border-radius: 20px;

  background: var(--card);

  border: 1px solid var(--border);

  box-shadow:
    0 30px 80px
      rgba(0,0,0,.32);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 15px;

  margin-bottom: 20px;
}

.modal-kicker {
  color: var(--primary);

  font-size: 7px;
  font-weight: 900;

  letter-spacing: .12em;

  margin-bottom: 4px;
}

.modal-head h3 {
  margin: 0;

  color: var(--text);

  font-size: 18px;
  font-weight: 850;
}

.modal-close {
  width: 34px;
  height: 34px;

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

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

.password-form {
  display: grid;

  gap: 13px;
}

.password-form label {
  display: grid;

  gap: 6px;

  color: var(--muted);

  font-size: 9px;
  font-weight: 750;
}

.password-form input {
  width: 100%;
  height: 42px;

  padding: 0 12px;

  border: 1px solid var(--border);

  border-radius: 9px;

  background: var(--input);

  color: var(--text);

  outline: none;

  font-size: 10px;
}

.password-form input:focus {
  border-color: var(--primary);
}

.password-tip {
  display: flex;
  align-items: center;

  gap: 7px;

  padding: 10px;

  border-radius: 9px;

  color: var(--muted);

  background: var(--hover);

  font-size: 8px;
}

.modal-actions {
  display: flex;

  justify-content: flex-end;

  gap: 9px;

  margin-top: 8px;
}

.cancel-button {
  display: inline-flex;
  align-items: center;

  gap: 6px;

  padding: 10px 14px;

  border-radius: 9px;

  border: 1px solid var(--border);

  background: transparent;

  color: var(--text);

  font-size: 9px;
  font-weight: 750;

  cursor: pointer;
}

.cancel-button:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.save-button {
  display: inline-flex;
  align-items: center;

  gap: 7px;

  padding: 10px 15px;

  border-radius: 9px;

  border: 0;

  background:
    linear-gradient(
      135deg,
      #3882f6,
      #6366f1
    );

  color: white;

  font-size: 9px;
  font-weight: 800;

  cursor: pointer;
}

.save-button:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.delete-modal {
  max-width: 430px;
}

.delete-modal-icon {
  width: 48px;
  height: 48px;

  display: flex;
  align-items: center;
  justify-content: center;

  margin-bottom: 15px;

  border-radius: 14px;

  color: var(--red);

  background:
    rgba(239,68,68,.09);
}

.delete-modal-content h3 {
  margin: 0 0 7px;

  color: var(--text);

  font-size: 18px;
  font-weight: 850;
}

.delete-modal-content p {
  margin: 0;

  color: var(--muted);

  font-size: 10px;

  line-height: 1.6;
}

.delete-confirm-button {
  display: inline-flex;
  align-items: center;

  gap: 7px;

  padding: 10px 14px;

  border-radius: 9px;

  border: 1px solid
    rgba(239,68,68,.3);

  background:
    rgba(239,68,68,.1);

  color: var(--red);

  font-size: 9px;
  font-weight: 850;

  cursor: pointer;
}

.delete-confirm-button:disabled {
  opacity: .5;
  cursor: not-allowed;
}

/* ============================================================
   RESPONSIVE
============================================================ */

@media (max-width: 850px) {
  .settings-layout {
    grid-template-columns: 1fr;
  }

  .settings-tabs {
    position: static;

    display: grid;

    grid-template-columns:
      repeat(4,1fr);

    gap: 4px;
  }

  .tabs-label,
  .settings-side-note {
    display: none;
  }

  .settings-tab {
    justify-content: center;
  }

  .settings-tab span:last-child {
    display: none;
  }
}

@media (max-width: 600px) {
  .settings-hero {
    min-height: 135px;

    padding: 20px;
  }

  .settings-hero h1 {
    font-size: 23px;
  }

  .settings-hero-icon {
    width: 48px;
    height: 48px;
  }

  .settings-tabs {
    grid-template-columns:
      repeat(2,1fr);
  }

  .settings-tab {
    justify-content: flex-start;
  }

  .settings-tab span:last-child {
    display: block;
  }

  .settings-row {
    align-items: flex-start;

    padding: 13px 0;
  }

  .settings-row-left {
    align-items: flex-start;
  }

  .settings-select {
    min-width: 105px;
  }

  .theme-options {
    grid-template-columns: 1fr;
  }

  .save-bar {
    align-items: flex-start;

    flex-direction: column;
  }

  .save-settings-button {
    width: 100%;
    justify-content: center;
  }

  .security-action {
    align-items: flex-start;

    padding: 14px 0;
  }
}

@media (max-width: 430px) {
  .settings-card {
    padding: 17px;
  }

  .settings-hero {
    padding: 18px;
  }

  .settings-hero-icon {
    display: none;
  }

  .settings-select {
    min-width: 95px;
    max-width: 105px;
  }

  .settings-row-desc {
    max-width: 180px;
  }

  .security-button {
    white-space: nowrap;
  }
}
`;

export default Settings;