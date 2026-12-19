
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  WalletCards,
  Target,
  Sparkles,
  BarChart3,
  UserRound,
  Settings,
  Sun,
  Moon,
  LogOut,
  Bell,
  ChevronDown,
  Menu,
  X,
  CheckCheck,
  Clock3,
  Heart,
  ArrowRight,
} from "lucide-react";

import { NavLink, Outlet, useNavigate } from "react-router-dom";

const DashboardLayout = () => {
  const navigate = useNavigate();
  const notificationRef = useRef(null);

  // THEME
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("finova-theme");

    if (saved === "light") return false;
    if (saved === "dark") return true;

    return true;
  });

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readNotifications, setReadNotifications] = useState([]);

  // USER INFORMATION
  const user = useMemo(() => {
    try {
      const saved =
        localStorage.getItem("finova_user") ||
        localStorage.getItem("user");

      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }, []);

  const displayName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.user?.name ||
    "Samiksha";

  const displayEmail =
    user?.email ||
    user?.user?.email ||
    "Your Finova account";

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  // THEME SYNCHRONIZATION
  useEffect(() => {
    const theme = darkMode ? "dark" : "light";

    localStorage.setItem("finova-theme", theme);

    document.documentElement.setAttribute(
      "data-theme",
      theme
    );

    document.body.classList.toggle("finova-dark", darkMode);
    document.body.classList.toggle("finova-light", !darkMode);
  }, [darkMode]);

  // CLOSE NOTIFICATION ON OUTSIDE CLICK
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // NOTIFICATION DATA
  // These are reminder prompts, not automatic activity detection.
  const notifications = [
    {
      id: "transactions",
      icon: ArrowLeftRight,
      tone: "purple",
      title: "A little money check-in 💜",
      message:
        "Remember to add today's income and expenses to your transactions.",
      time: "Daily reminder",
      action: "Add transaction",
      path: "/transactions",
    },
    {
      id: "budget",
      icon: WalletCards,
      tone: "orange",
      title: "How is your budget doing?",
      message:
        "Take a moment to review your monthly budget and spending.",
      time: "Budget reminder",
      action: "View budget",
      path: "/budget",
    },
    {
      id: "goals",
      icon: Target,
      tone: "green",
      title: "Small steps make big savings ✨",
      message:
        "Check your savings goal and keep your progress moving.",
      time: "Savings reminder",
      action: "View goals",
      path: "/goals",
    },
  ];

  const unreadCount = notifications.filter(
    (item) => !readNotifications.includes(item.id)
  ).length;

  const markAllAsRead = () => {
    setReadNotifications(
      notifications.map((item) => item.id)
    );
  };

  const openNotification = (item) => {
    setReadNotifications((previous) =>
      previous.includes(item.id)
        ? previous
        : [...previous, item.id]
    );

    setNotificationsOpen(false);
    navigate(item.path);
  };

  // PROFILE
  const openProfile = () => {
    setNotificationsOpen(false);
    setMobileOpen(false);
    navigate("/profile");
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // SIDEBAR ITEMS
  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Transactions",
      path: "/transactions",
      icon: ArrowLeftRight,
    },
    {
      name: "Budget",
      path: "/budget",
      icon: WalletCards,
    },
    {
      name: "Goals",
      path: "/goals",
      icon: Target,
    },
    {
      name: "AI Assistant",
      path: "/ai",
      icon: Sparkles,
    },
    {
      name: "Reports",
      path: "/reports",
      icon: BarChart3,
    },
    {
      name: "Profile",
      path: "/profile",
      icon: UserRound,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ];

  return (
    <div
      className={`finova-layout ${
        darkMode ? "finova-dark" : "finova-light"
      }`}
    >
      <style>{`

        * {
          box-sizing: border-box;
        }

        /* ================= DARK MODE ================= */

        .finova-layout.finova-dark {
          --bg: #081120;
          --sidebar: #081120;
          --header: #081120;
          --card: #0f1b2d;
          --border: #1d3048;
          --text: #f8fafc;
          --muted: #94a3b8;
          --soft: #64748b;
          --hover: #13243b;
          --panel-shadow: 0 18px 50px rgba(0,0,0,.35);

          background: var(--bg);
          color: var(--text);
          color-scheme: dark;
        }

        /* ================= LIGHT MODE ================= */

        .finova-layout.finova-light {
          --bg: #f7f9fd;
          --sidebar: #ffffff;
          --header: #ffffff;
          --card: #ffffff;
          --border: #e4e9f2;
          --text: #172554;
          --muted: #64748b;
          --soft: #94a3b8;
          --hover: #f1f4ff;
          --panel-shadow: 0 18px 45px rgba(50,70,120,.14);

          background: var(--bg);
          color: var(--text);
          color-scheme: light;
        }

        .finova-layout {
          min-height: 100vh;
          width: 100%;
          display: flex;
          overflow-x: hidden;

          font-family: Inter, system-ui, sans-serif;

          transition:
            background .25s ease,
            color .25s ease;
        }

        /* ================= SIDEBAR ================= */

        .finova-sidebar {
          width: 250px;
          min-width: 250px;
          height: 100vh;

          position: fixed;
          left: 0;
          top: 0;
          z-index: 1000;

          display: flex;
          flex-direction: column;

          background: var(--sidebar);
          border-right: 1px solid var(--border);

          transition: .25s ease;
        }

        .finova-logo-area {
          height: 96px;
          min-height: 96px;
          padding: 0 24px;

          display: flex;
          align-items: center;

          border-bottom: 1px solid var(--border);
        }

        .finova-logo {
          display: flex;
          align-items: center;
          gap: 10px;

          font-size: 22px;
          font-weight: 800;
          color: var(--text);
        }

        .finova-logo-box {
          width: 38px;
          height: 38px;
          border-radius: 11px;

          display: flex;
          align-items: center;
          justify-content: center;

          color: white;
          font-size: 22px;
          font-weight: 800;

          background: linear-gradient(
            135deg,
            #3882f6,
            #8b5cf6
          );
        }

        .finova-nav {
          flex: 1;
          padding: 25px 15px;
          overflow-y: auto;
        }

        .finova-nav-item {
          width: 100%;
          height: 45px;
          margin-bottom: 7px;
          padding: 0 14px;

          display: flex;
          align-items: center;
          gap: 13px;

          border-radius: 12px;

          color: var(--muted);
          text-decoration: none;

          font-size: 14px;
          font-weight: 600;

          transition: .2s ease;
        }

        .finova-nav-item svg {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
        }

        .finova-nav-item:hover {
          color: var(--text);
          background: var(--hover);
          transform: translateX(2px);
        }

        .finova-nav-item.active {
          color: white;

          background: linear-gradient(
            135deg,
            #3882f6,
            #6366f1
          );

          box-shadow: 0 10px 25px rgba(56,130,246,.25);
        }

        .finova-sidebar-bottom {
          padding: 18px 15px 22px;
        }

        .finova-theme-btn,
        .finova-logout-btn {
          width: 100%;
          height: 44px;
          padding: 0 14px;

          display: flex;
          align-items: center;
          gap: 13px;

          border: 0;
          border-radius: 11px;

          background: transparent;
          color: var(--muted);

          font-size: 14px;
          font-weight: 600;

          cursor: pointer;
        }

        .finova-theme-btn:hover,
        .finova-logout-btn:hover {
          color: var(--text);
          background: var(--hover);
        }

        .finova-theme-btn svg,
        .finova-logout-btn svg {
          width: 18px;
          height: 18px;
        }

        /* ================= MAIN ================= */

        .finova-main {
          width: calc(100% - 250px);
          margin-left: 250px;
          min-height: 100vh;

          background: var(--bg);
        }

        /* ================= HEADER ================= */

        .finova-header {
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: flex-end;

          padding: 0 28px;

          background: var(--header);
          border-bottom: 1px solid var(--border);

          position: sticky;
          top: 0;
          z-index: 100;
        }

        .finova-header-right {
          display: flex;
          align-items: center;
          gap: 22px;
        }

        /* ================= NOTIFICATIONS ================= */

        .finova-notification-wrap {
          position: relative;
        }

        .finova-notification {
          width: 42px;
          height: 42px;

          display: flex;
          align-items: center;
          justify-content: center;

          border: 1px solid transparent;
          border-radius: 13px;

          background: transparent;
          color: var(--muted);

          cursor: pointer;
          position: relative;
        }

        .finova-notification:hover,
        .finova-notification.is-open {
          background: var(--hover);
          color: #6366f1;
          border-color: var(--border);
        }

        .finova-notification-dot {
          position: absolute;
          width: 9px;
          height: 9px;

          border-radius: 50%;
          background: #fb7185;

          top: 7px;
          right: 7px;

          border: 2px solid var(--header);
        }

        .finova-notification-count {
          position: absolute;
          top: -5px;
          right: -7px;

          min-width: 18px;
          height: 18px;
          padding: 0 4px;

          border-radius: 20px;

          display: grid;
          place-items: center;

          background: linear-gradient(
            135deg,
            #fb7185,
            #ec4899
          );

          color: white;
          font-size: 10px;
          font-weight: 800;

          border: 2px solid var(--header);
        }

        .finova-notification-panel {
          position: absolute;
          top: 55px;
          right: -12px;

          width: min(390px, calc(100vw - 30px));

          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 19px;

          box-shadow: var(--panel-shadow);
          overflow: hidden;

          z-index: 1200;

          animation: finova-pop .18s ease-out;
        }

        @keyframes finova-pop {
          from {
            opacity: 0;
            transform: translateY(-7px) scale(.98);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .finova-notification-heading {
          padding: 17px 18px 14px;

          display: flex;
          align-items: center;
          justify-content: space-between;

          border-bottom: 1px solid var(--border);
        }

        .finova-notification-title {
          display: flex;
          align-items: center;
          gap: 9px;

          color: var(--text);
          font-size: 15px;
          font-weight: 800;
        }

        .finova-notification-subtitle {
          margin-top: 4px;
          color: var(--muted);
          font-size: 11px;
        }

        .finova-mark-all {
          border: 0;
          background: transparent;

          color: #6366f1;
          font-size: 11px;
          font-weight: 700;

          cursor: pointer;
          padding: 7px;
          border-radius: 8px;
        }

        .finova-mark-all:hover {
          background: var(--hover);
        }

        .finova-notification-list {
          max-height: 390px;
          overflow-y: auto;
          padding: 7px;
        }

        .finova-notification-item {
          width: 100%;

          display: flex;
          align-items: flex-start;
          gap: 11px;

          padding: 13px 11px;

          border: 0;
          border-radius: 13px;

          text-align: left;

          background: transparent;
          color: var(--text);

          cursor: pointer;
          transition: background .18s ease;
        }

        .finova-notification-item:hover {
          background: var(--hover);
        }

        .finova-notification-item.is-read {
          opacity: .62;
        }

        .finova-notification-icon {
          width: 39px;
          height: 39px;
          min-width: 39px;

          display: grid;
          place-items: center;

          border-radius: 13px;
        }

        .finova-notification-icon.purple {
          color: #8b5cf6;
          background: rgba(139,92,246,.13);
        }

        .finova-notification-icon.orange {
          color: #f59e0b;
          background: rgba(245,158,11,.13);
        }

        .finova-notification-icon.green {
          color: #10b981;
          background: rgba(16,185,129,.13);
        }

        .finova-notification-copy {
          flex: 1;
          min-width: 0;
        }

        .finova-notification-item-title {
          display: block;

          font-size: 12px;
          line-height: 1.45;
          font-weight: 800;

          color: var(--text);
        }

        .finova-notification-message {
          display: block;
          margin-top: 4px;

          color: var(--muted);
          font-size: 11px;
          line-height: 1.55;
        }

        .finova-notification-time {
          display: flex;
          align-items: center;
          gap: 4px;

          margin-top: 7px;

          color: var(--soft);
          font-size: 10px;
        }

        .finova-unread-indicator {
          width: 7px;
          height: 7px;
          min-width: 7px;

          margin-top: 5px;

          border-radius: 50%;
          background: #8b5cf6;
        }

        .finova-notification-item.is-read
        .finova-unread-indicator {
          background: transparent;
        }

        .finova-notification-action {
          display: inline-flex;
          align-items: center;
          gap: 5px;

          margin-top: 8px;

          color: #6366f1;
          font-size: 10px;
          font-weight: 800;
        }

        .finova-notification-footer {
          padding: 11px 17px;

          border-top: 1px solid var(--border);

          color: var(--muted);
          font-size: 10px;
          text-align: center;
        }

        /* ================= PROFILE AVATAR ================= */

        .finova-user {
          display: flex;
          align-items: center;
          gap: 10px;

          cursor: pointer;

          border: 1px solid transparent;
          border-radius: 14px;

          padding: 5px 8px 5px 5px;

          background: transparent;
          text-align: left;

          transition: .2s ease;
        }

        .finova-user:hover {
          background: var(--hover);
          border-color: var(--border);
        }

        .finova-avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;

          display: flex;
          align-items: center;
          justify-content: center;

          background: linear-gradient(
            135deg,
            #6366f1,
            #a855f7
          );

          color: white;
          font-size: 14px;
          font-weight: 800;

          box-shadow: 0 7px 18px rgba(99,102,241,.22);
        }

        .finova-user-info {
          display: flex;
          flex-direction: column;
        }

        .finova-user-name {
          font-size: 13px;
          font-weight: 800;
          color: var(--text);
        }

        .finova-user-sub {
          max-width: 180px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;

          font-size: 10px;
          color: var(--muted);

          margin-top: 3px;
        }

        .finova-user-chevron {
          color: var(--muted);
          margin-left: 4px;
        }

        /* ================= MOBILE ================= */

        .finova-mobile-btn {
          display: none;

          width: 40px;
          height: 40px;

          border: 1px solid var(--border);
          border-radius: 10px;

          background: var(--card);
          color: var(--text);

          align-items: center;
          justify-content: center;

          cursor: pointer;
        }

        .finova-content {
          padding: 28px;
          min-height: calc(100vh - 76px);
        }

        @media (max-width: 900px) {
          .finova-sidebar {
            transform: translateX(-100%);
          }

          .finova-sidebar.mobile-open {
            transform: translateX(0);
            box-shadow: 20px 0 50px rgba(0,0,0,.2);
          }

          .finova-main {
            width: 100%;
            margin-left: 0;
          }

          .finova-header {
            justify-content: space-between;
            padding: 0 18px;
            gap: 12px;
          }

          .finova-mobile-btn {
            display: flex;
          }

          .finova-header-right {
            margin-left: auto;
          }

          .finova-content {
            padding: 18px;
          }
        }

        @media (max-width: 600px) {
          .finova-header-right {
            gap: 10px;
          }

          .finova-user-info,
          .finova-user-chevron {
            display: none;
          }

          .finova-notification-panel {
            right: -62px;
          }

          .finova-content {
            padding: 14px;
          }
        }

      `}</style>

      {/* ================= SIDEBAR ================= */}

      <aside
        className={`finova-sidebar ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >
        <div className="finova-logo-area">
          <div className="finova-logo">
            <div className="finova-logo-box">F</div>
            <span>Finova</span>
          </div>
        </div>

        <nav className="finova-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `finova-nav-item ${
                    isActive ? "active" : ""
                  }`
                }
              >
                <Icon />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="finova-sidebar-bottom">
          <button
            className="finova-theme-btn"
            onClick={() => setDarkMode((prev) => !prev)}
            type="button"
          >
            {darkMode ? <Sun /> : <Moon />}

            <span>
              {darkMode ? "Light Mode" : "Dark Mode"}
            </span>
          </button>

          <button
            className="finova-logout-btn"
            onClick={handleLogout}
            type="button"
          >
            <LogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTENT ================= */}

      <main className="finova-main">
        <header className="finova-header">

          <button
            className="finova-mobile-btn"
            onClick={() =>
              setMobileOpen((prev) => !prev)
            }
            type="button"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>

          {/* SEARCH BAR REMOVED */}

          <div className="finova-header-right">

            {/* NOTIFICATION BELL */}

            <div
              className="finova-notification-wrap"
              ref={notificationRef}
            >
              <button
                className={`finova-notification ${
                  notificationsOpen ? "is-open" : ""
                }`}
                onClick={() =>
                  setNotificationsOpen((prev) => !prev)
                }
                aria-label="Open notifications"
                aria-expanded={notificationsOpen}
                type="button"
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <>
                    <span className="finova-notification-dot" />

                    <span className="finova-notification-count">
                      {unreadCount}
                    </span>
                  </>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN */}

              {notificationsOpen && (
                <section
                  className="finova-notification-panel"
                  aria-label="Notifications"
                >
                  <div className="finova-notification-heading">

                    <div>
                      <div className="finova-notification-title">
                        <Heart size={16} color="#a78bfa" />
                        Your reminders
                      </div>

                      <div className="finova-notification-subtitle">
                        Little steps for healthier finances
                      </div>
                    </div>

                    <button
                      className="finova-mark-all"
                      onClick={markAllAsRead}
                      type="button"
                    >
                      <CheckCheck
                        size={13}
                        style={{
                          verticalAlign: "middle",
                          marginRight: 4,
                        }}
                      />

                      Mark all read
                    </button>
                  </div>

                  <div className="finova-notification-list">

                    {notifications.map((item) => {
                      const Icon = item.icon;

                      const isRead =
                        readNotifications.includes(item.id);

                      return (
                        <button
                          className={`finova-notification-item ${
                            isRead ? "is-read" : ""
                          }`}
                          key={item.id}
                          onClick={() =>
                            openNotification(item)
                          }
                          type="button"
                        >
                          <span
                            className={`finova-notification-icon ${item.tone}`}
                          >
                            <Icon size={18} />
                          </span>

                          <span className="finova-notification-copy">

                            <span className="finova-notification-item-title">
                              {item.title}
                            </span>

                            <span className="finova-notification-message">
                              {item.message}
                            </span>

                            <span className="finova-notification-time">
                              <Clock3 size={11} />
                              {item.time}
                            </span>

                            <span className="finova-notification-action">
                              {item.action}
                              <ArrowRight size={12} />
                            </span>

                          </span>

                          <span className="finova-unread-indicator" />

                        </button>
                      );
                    })}

                  </div>

                  <div className="finova-notification-footer">
                    You're doing great. One small step at a time 💜
                  </div>
                </section>
              )}
            </div>

            {/* PROFILE AVATAR */}

            <button
              className="finova-user"
              onClick={openProfile}
              type="button"
              aria-label="Open your profile"
              title="View profile"
            >
              <span className="finova-avatar">
                {initials || "S"}
              </span>

              <span className="finova-user-info">

                <span className="finova-user-name">
                  {displayName}
                </span>

                <span className="finova-user-sub">
                  {displayEmail}
                </span>

              </span>

              <ChevronDown
                size={15}
                className="finova-user-chevron"
              />
            </button>

          </div>
        </header>

        {/* CHILD PAGES */}

        <div className="finova-content">
          <Outlet
            context={{
              darkMode,
              setDarkMode,
            }}
          />
        </div>

      </main>
    </div>
  );
};

export default DashboardLayout;
