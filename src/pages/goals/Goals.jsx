import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  MoreHorizontal,
  PiggyBank,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  WalletCards,
  X,
  AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const moneyFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const money = (value) => {
  const n = Number(value);
  return `₹${moneyFormatter.format(Number.isFinite(n) ? n : 0)}`;
};

const numberValue = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const getId = (goal) => goal?._id || goal?.id || goal?.goalId || null;

const extractGoals = (response) => {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.goals)) return data.goals;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.goals)) return data.data.goals;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const normalizeGoal = (goal = {}) => {
  const target = Math.max(
    numberValue(
      goal.target ??
        goal.targetAmount ??
        goal.amount ??
        goal.goalAmount
    ),
    0
  );

  const saved = Math.max(
    numberValue(
      goal.saved ??
        goal.savedAmount ??
        goal.currentAmount ??
        goal.currentSavings
    ),
    0
  );

  const monthly = Math.max(
    numberValue(
      goal.monthly ??
        goal.monthlyContribution ??
        goal.contribution ??
        goal.monthlyAmount
    ),
    0
  );

  const name =
    String(
      goal.name ||
        goal.title ||
        goal.goalName ||
        "Financial Goal"
    ).trim() || "Financial Goal";

  const date =
    goal.date ||
    goal.targetDate ||
    goal.deadline ||
    "";

  const percentage =
    target > 0
      ? Math.min(Math.max((saved / target) * 100, 0), 100)
      : 0;

  return {
    ...goal,
    id: getId(goal),
    name,
    target,
    saved: Math.min(saved, target || saved),
    monthly,
    date,
    icon: goal.icon || "🎯",
    percentage,
  };
};

const initialForm = {
  name: "",
  target: "",
  saved: "",
  monthly: "",
  date: "",
  icon: "🎯",
};

const icons = [
  "🎯",
  "💻",
  "🚗",
  "🏠",
  "✈️",
  "🎓",
  "💰",
  "💍",
  "📱",
  "🛍️",
  "🏖️",
  "🚀",
];

const detectDarkMode = () => {
  if (typeof document === "undefined") return false;

  const html = document.documentElement;
  const body = document.body;

  if (html.classList.contains("dark") || body.classList.contains("dark")) {
    return true;
  }

  const explicitValues = [
    html.getAttribute("data-theme"),
    body.getAttribute("data-theme"),
    html.getAttribute("data-mode"),
    body.getAttribute("data-mode"),
  ].filter(Boolean);

  if (explicitValues.includes("light")) return false;
  if (explicitValues.includes("dark")) return true;

  try {
    const storedTheme =
      localStorage.getItem("finova-theme") ||
      localStorage.getItem("theme");
    return storedTheme === "dark";
  } catch {
    return false;
  }
};

export default function Goals() {
  const navigate = useNavigate();

  const [darkMode, setDarkMode] = useState(detectDarkMode());
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [showMoneyModal, setShowMoneyModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [addAmount, setAddAmount] = useState("");

  const [openMenu, setOpenMenu] = useState(null);

  const [deleteGoal, setDeleteGoal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const updateTheme = () => setDarkMode(detectDarkMode());

    updateTheme();

    const observer = new MutationObserver(updateTheme);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-mode"],
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-mode"],
    });

    const timer = window.setInterval(updateTheme, 500);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const loadGoals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/goals");
      const list = extractGoals(response)
        .map(normalizeGoal)
        .filter((goal) => goal.id);

      setGoals(list);
    } catch (err) {
      console.error("Failed to load goals:", err);
      setGoals([]);
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to load your goals."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const summary = useMemo(() => {
    const totalTarget = goals.reduce(
      (sum, goal) => sum + numberValue(goal.target),
      0
    );

    const totalSaved = goals.reduce(
      (sum, goal) => sum + numberValue(goal.saved),
      0
    );

    const totalMonthly = goals.reduce(
      (sum, goal) => sum + numberValue(goal.monthly),
      0
    );

    const completed = goals.filter(
      (goal) => goal.target > 0 && goal.saved >= goal.target
    ).length;

    const progress =
      totalTarget > 0
        ? Math.min(Math.max((totalSaved / totalTarget) * 100, 0), 100)
        : 0;

    return {
      totalTarget,
      totalSaved,
      totalMonthly,
      completed,
      progress,
    };
  }, [goals]);

  const activeGoals = useMemo(
    () => goals.filter((goal) => goal.target <= 0 || goal.saved < goal.target),
    [goals]
  );

  const aiInsight = useMemo(() => {
    if (!goals.length) {
      return {
        title: "Start your financial journey",
        text: "Create your first savings goal and Finova will track your progress.",
      };
    }

    if (!activeGoals.length) {
      return {
        title: "All goals are complete 🎉",
        text: "Every goal has reached its target. Create your next financial milestone.",
      };
    }

    const closest = [...activeGoals].sort(
      (a, b) => b.percentage - a.percentage
    )[0];

    const remaining = Math.max(closest.target - closest.saved, 0);

    if (closest.monthly > 0) {
      const months = Math.ceil(remaining / closest.monthly);
      return {
        title: `${closest.name} is ${Math.round(closest.percentage)}% complete`,
        text: `You are ${money(remaining)} away. At ${money(
          closest.monthly
        )} per month, the target is approximately ${months} ${
          months === 1 ? "month" : "months"
        } away.`,
      };
    }

    return {
      title: `Keep going with ${closest.name}`,
      text: `You have saved ${money(closest.saved)} toward your ${money(
        closest.target
      )} target. Add a monthly contribution to estimate the timeline.`,
    };
  }, [goals, activeGoals]);

  const openAddModal = () => {
    setEditingGoal(null);
    setForm(initialForm);
    setError("");
    setOpenMenu(null);
    setShowGoalModal(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setForm({
      name: goal.name || "",
      target: goal.target ? String(goal.target) : "",
      saved: goal.saved ? String(goal.saved) : "",
      monthly: goal.monthly ? String(goal.monthly) : "",
      date: goal.date ? String(goal.date).slice(0, 10) : "",
      icon: goal.icon || "🎯",
    });
    setError("");
    setOpenMenu(null);
    setShowGoalModal(true);
  };

  const closeGoalModal = () => {
    if (saving) return;
    setShowGoalModal(false);
    setEditingGoal(null);
    setForm(initialForm);
    setError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSaveGoal = async (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const target = Number(form.target);
    const saved = Number(form.saved || 0);
    const monthly = Number(form.monthly || 0);

    if (!name) return setError("Please enter a goal name.");
    if (!Number.isFinite(target) || target <= 0) {
      return setError("Target amount must be greater than ₹0.");
    }
    if (!Number.isFinite(saved) || saved < 0) {
      return setError("Saved amount cannot be negative.");
    }
    if (saved > target) {
      return setError("Saved amount cannot be greater than the target.");
    }
    if (!Number.isFinite(monthly) || monthly < 0) {
      return setError("Monthly contribution cannot be negative.");
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name,
        targetAmount: target,
        currentAmount: saved,
        monthlyContribution: monthly,
        deadline: form.date || null,
        category: editingGoal?.category || "General",
        type: editingGoal?.type || "Savings",
        priority: editingGoal?.priority || "Medium",
        icon: form.icon || "🎯",
      };

      if (editingGoal?.id) {
        await api.put(`/goals/${editingGoal.id}`, payload);
      } else {
        await api.post("/goals", payload);
      }

      await loadGoals();
      closeGoalModal();
    } catch (err) {
      console.error("Failed to save goal:", err);
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to save the goal."
      );
    } finally {
      setSaving(false);
    }
  };

  const askDelete = (goal) => {
    setOpenMenu(null);
    setDeleteGoal(goal);
    setError("");
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setDeleteGoal(null);
  };

  const confirmDelete = async () => {
    if (!deleteGoal?.id) return;

    try {
      setDeleting(true);
      setError("");

      await api.delete(`/goals/${deleteGoal.id}`);

      setGoals((prev) => prev.filter((goal) => goal.id !== deleteGoal.id));
      setDeleteGoal(null);
    } catch (err) {
      console.error("Failed to delete goal:", err);
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to delete the goal."
      );
    } finally {
      setDeleting(false);
    }
  };

  const openAddMoney = (goal) => {
    if (goal.target > 0 && goal.saved >= goal.target) return;

    setSelectedGoal(goal);
    setAddAmount("");
    setError("");
    setOpenMenu(null);
    setShowMoneyModal(true);
  };

  const closeMoneyModal = () => {
    if (saving) return;
    setShowMoneyModal(false);
    setSelectedGoal(null);
    setAddAmount("");
    setError("");
  };

  const handleAddMoney = async (event) => {
    event.preventDefault();

    if (!selectedGoal?.id) return;

    const amount = Number(addAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return setError("Enter an amount greater than ₹0.");
    }

    const newSaved = selectedGoal.saved + amount;

    if (selectedGoal.target > 0 && newSaved > selectedGoal.target) {
      return setError(
        `You can add maximum ${money(
          selectedGoal.target - selectedGoal.saved
        )}.`
      );
    }

    try {
      setSaving(true);
      setError("");

      await api.put(`/goals/${selectedGoal.id}`, {
        name: selectedGoal.name,
        targetAmount: selectedGoal.target,
        currentAmount: newSaved,
        monthlyContribution: selectedGoal.monthly,
        deadline: selectedGoal.date || null,
        category: selectedGoal.category || "General",
        type: selectedGoal.type || "Savings",
        priority: selectedGoal.priority || "Medium",
        icon: selectedGoal.icon || "🎯",
      });

      await loadGoals();
      closeMoneyModal();
    } catch (err) {
      console.error("Failed to add money:", err);
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to update savings."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "No target date";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "No target date";

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatus = (goal) => {
    if (goal.target > 0 && goal.saved >= goal.target) return "Completed";

    if (goal.date) {
      const targetDate = new Date(goal.date);
      if (!Number.isNaN(targetDate.getTime())) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        targetDate.setHours(0, 0, 0, 0);

        const days = Math.ceil(
          (targetDate.getTime() - today.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        if (days < 0) return "Past target";
        if (days <= 30) return "Due soon";
      }
    }

    return "In progress";
  };

  return (
    <>
      <style>{`
        .finova-goals-page {
          min-height: 100%;
          width: 100%;
          padding: 26px 28px 40px;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          color: #172033;
          background: #f6f8fc;
        }

        .finova-goals-page.dark {
          color: #f7f9ff;
          background:
            radial-gradient(circle at 85% 0%, rgba(111,76,220,.10), transparent 30%),
            #06101f;
        }

        .goals-hero,
        .stat-card,
        .panel,
        .goal-card,
        .modal,
        .delete-modal {
          border: 1px solid #e3e8f1;
          background: #ffffff;
          box-shadow: 0 8px 28px rgba(30,48,82,.045);
        }

        .dark .goals-hero,
        .dark .stat-card,
        .dark .panel,
        .dark .goal-card,
        .dark .modal,
        .dark .delete-modal {
          border-color: #1b3557;
          background: #0a192d;
          box-shadow: none;
        }

        .goals-hero {
          position: relative;
          overflow: hidden;
          border-radius: 20px;
          padding: 28px 30px;
          margin-bottom: 18px;
          background:
            radial-gradient(circle at 90% 10%, rgba(133,92,255,.10), transparent 34%),
            linear-gradient(115deg, #ffffff, #f2f5ff);
        }

        .dark .goals-hero {
          background:
            radial-gradient(circle at 90% 10%, rgba(169,67,236,.22), transparent 35%),
            linear-gradient(115deg, #0d1d38, #18132d);
        }

        .goals-hero:after {
          content: "";
          position: absolute;
          width: 250px;
          height: 250px;
          right: -100px;
          top: -150px;
          border-radius: 50%;
          border: 1px solid rgba(117,100,238,.15);
          box-shadow: 0 0 0 35px rgba(117,100,238,.035),
                      0 0 0 70px rgba(117,100,238,.02);
        }

        .hero-content {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .hero-title {
          margin: 0 0 7px;
          font-size: 29px;
          font-weight: 800;
          letter-spacing: -.7px;
          background: linear-gradient(90deg,#172033,#526df5 65%,#914de6);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .dark .hero-title {
          background: linear-gradient(90deg,#fff,#8eb5ff 65%,#b36bff);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .hero-subtitle {
          margin: 0;
          color: #7b879b;
          font-size: 12px;
        }

        .dark .hero-subtitle { color: #7e9bc7; }

        .gradient-btn {
          border: 0;
          color: #fff;
          cursor: pointer;
          min-height: 44px;
          padding: 0 17px;
          border-radius: 11px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          font-weight: 700;
          font-size: 12px;
          background: linear-gradient(135deg,#397df6,#7658f4 55%,#a24ce8);
          box-shadow: 0 10px 25px rgba(75,99,240,.20);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .gradient-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(75,99,240,.28);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4,1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .stat-card {
          position: relative;
          overflow: hidden;
          min-height: 128px;
          border-radius: 17px;
          padding: 18px;
        }

        .stat-card:before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg,#377ef6,#875cf5,#e749a9);
        }

        .stat-icon {
          width: 37px;
          height: 37px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 11px;
        }

        .blue { color:#557ef5; background:rgba(65,117,240,.12); }
        .green { color:#12ad84; background:rgba(28,190,145,.12); }
        .purple { color:#8c58e8; background:rgba(142,83,235,.12); }
        .pink { color:#e95b9d; background:rgba(234,65,150,.11); }

        .dark .blue { color:#6da0ff; }
        .dark .green { color:#42d8ad; }
        .dark .purple { color:#b179ff; }
        .dark .pink { color:#ff72b9; }

        .stat-label {
          color:#77839a;
          font-size:10px;
          font-weight:600;
          margin-bottom:5px;
        }

        .dark .stat-label { color:#83a0ca; }

        .stat-value {
          font-size:21px;
          font-weight:800;
          letter-spacing:-.3px;
          margin-bottom:4px;
        }

        .stat-small {
          color:#8792a5;
          font-size:9px;
        }

        .dark .stat-small { color:#6080ae; }

        .stat-decoration {
          position:absolute;
          right:-25px;
          bottom:-30px;
          width:95px;
          height:95px;
          border-radius:50%;
          border:14px solid rgba(76,116,230,.055);
        }

        .main-grid {
          display:grid;
          grid-template-columns:minmax(0,1.75fr) minmax(300px,.8fr);
          gap:18px;
          align-items:start;
        }

        .panel {
          border-radius:18px;
          overflow:hidden;
        }

        .overview-card { padding:20px; margin-bottom:18px; }

        .overview-top {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:15px;
          margin-bottom:14px;
        }

        .panel-title {
          margin:0 0 4px;
          font-size:15px;
          font-weight:800;
        }

        .panel-subtitle {
          margin:0;
          color:#8490a5;
          font-size:10px;
        }

        .dark .panel-subtitle { color:#6383af; }

        .overview-percent {
          color:#527ff3;
          font-size:27px;
          font-weight:800;
        }

        .overview-progress {
          height:9px;
          overflow:hidden;
          border-radius:99px;
          background:#e9edf5;
        }

        .dark .overview-progress { background:rgba(83,117,170,.13); }

        .overview-progress-fill {
          height:100%;
          border-radius:inherit;
          background:linear-gradient(90deg,#4384ff,#745af5,#b14de9);
          transition:width .5s ease;
        }

        .overview-bottom {
          display:flex;
          justify-content:space-between;
          gap:10px;
          margin-top:10px;
          color:#7c879a;
          font-size:10px;
        }

        .goals-header {
          padding:18px 20px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:15px;
          border-bottom:1px solid #edf0f5;
        }

        .dark .goals-header { border-color:#152c49; }

        .text-action {
          border:0;
          background:transparent;
          color:#5c83ef;
          cursor:pointer;
          display:inline-flex;
          align-items:center;
          gap:5px;
          font-size:10px;
          font-weight:700;
        }

        .goals-list {
          padding:18px;
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:14px;
        }

        .goal-card {
          position:relative;
          min-height:210px;
          padding:17px;
          border-radius:15px;
          transition:transform .2s ease, box-shadow .2s ease;
        }

        .goal-card:hover {
          transform:translateY(-2px);
          box-shadow:0 12px 30px rgba(37,57,92,.08);
        }

        .dark .goal-card:hover { box-shadow:0 12px 30px rgba(0,0,0,.18); }

        .goal-top {
          display:flex;
          justify-content:space-between;
          align-items:flex-start;
        }

        .goal-icon {
          width:43px;
          height:43px;
          border-radius:13px;
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:21px;
          background:linear-gradient(145deg,rgba(63,123,245,.12),rgba(130,75,235,.10));
          border:1px solid rgba(87,129,232,.12);
        }

        .menu-wrap { position:relative; }

        .menu-button {
          width:31px;
          height:31px;
          border:0;
          border-radius:9px;
          background:transparent;
          color:#8291a9;
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
        }

        .menu-button:hover { background:#eef2f8; color:#27344c; }
        .dark .menu-button:hover { background:#142844; color:#fff; }

        .goal-menu {
          position:absolute;
          right:0;
          top:35px;
          z-index:30;
          width:150px;
          padding:5px;
          border:1px solid #e0e5ee;
          border-radius:11px;
          background:#fff;
          box-shadow:0 15px 35px rgba(0,0,0,.14);
        }

        .dark .goal-menu {
          background:#10233d;
          border-color:#274362;
          box-shadow:0 15px 35px rgba(0,0,0,.3);
        }

        .menu-item {
          width:100%;
          border:0;
          border-radius:8px;
          background:transparent;
          padding:9px 10px;
          display:flex;
          align-items:center;
          gap:8px;
          color:inherit;
          cursor:pointer;
          font-size:10px;
          text-align:left;
        }

        .menu-item:hover { background:#f2f5fa; }
        .dark .menu-item:hover { background:#173252; }
        .menu-item.delete { color:#e95f73; }

        .goal-info { margin-top:12px; }

        .goal-name {
          margin:0 0 5px;
          font-size:14px;
          font-weight:800;
          white-space:nowrap;
          overflow:hidden;
          text-overflow:ellipsis;
        }

        .goal-date {
          display:flex;
          align-items:center;
          gap:5px;
          color:#7d899d;
          font-size:9px;
        }

        .dark .goal-date { color:#6484ae; }

        .money-row {
          display:flex;
          align-items:flex-end;
          justify-content:space-between;
          margin-top:17px;
        }

        .saved {
          font-size:17px;
          font-weight:800;
        }

        .target {
          color:#7c879a;
          font-size:9px;
          margin-top:2px;
        }

        .dark .target { color:#6483ae; }

        .percentage {
          color:#628cf4;
          font-size:17px;
          font-weight:800;
        }

        .goal-progress {
          height:7px;
          margin-top:12px;
          overflow:hidden;
          border-radius:99px;
          background:#edf0f5;
        }

        .dark .goal-progress { background:rgba(73,108,160,.13); }

        .goal-fill {
          height:100%;
          border-radius:inherit;
          background:linear-gradient(90deg,#3d83ff,#795bf4,#ae51e7);
        }

        .goal-footer {
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:8px;
          margin-top:13px;
        }

        .status {
          display:flex;
          align-items:center;
          gap:5px;
          color:#13a981;
          font-size:9px;
          font-weight:700;
        }

        .status.due { color:#e99a27; }
        .status.past { color:#e75f73; }

        .add-money {
          border:1px solid rgba(79,126,235,.22);
          background:rgba(60,111,232,.07);
          color:#5c88ed;
          border-radius:8px;
          padding:7px 9px;
          font-size:9px;
          font-weight:700;
          cursor:pointer;
        }

        .add-money:hover { background:rgba(60,111,232,.13); }

        .empty {
          grid-column:1/-1;
          padding:55px 20px;
          text-align:center;
        }

        .empty-icon {
          width:58px;
          height:58px;
          margin:0 auto 13px;
          border-radius:16px;
          display:flex;
          align-items:center;
          justify-content:center;
          color:#5c87ef;
          background:rgba(69,117,235,.10);
        }

        .empty h3 { margin:0 0 6px; font-size:15px; }
        .empty p {
          max-width:360px;
          margin:0 auto 16px;
          color:#7d899d;
          font-size:10px;
          line-height:1.6;
        }

        .ai-panel {
          position:relative;
          overflow:hidden;
          min-height:280px;
          padding:21px;
          border-radius:18px;
          border:1px solid #dddff2;
          background:
            radial-gradient(circle at 100% 0%,rgba(136,87,240,.14),transparent 38%),
            linear-gradient(145deg,#f1f3ff,#f9f7ff);
        }

        .dark .ai-panel {
          border-color:#313477;
          background:
            radial-gradient(circle at 100% 0%,rgba(135,72,224,.27),transparent 38%),
            linear-gradient(145deg,#111e48,#1e1631);
        }

        .ai-badge {
          display:inline-flex;
          align-items:center;
          gap:6px;
          padding:6px 9px;
          border-radius:7px;
          background:rgba(93,74,190,.12);
          color:#8b6ae7;
          font-size:8px;
          font-weight:800;
          text-transform:uppercase;
          letter-spacing:.5px;
        }

        .dark .ai-badge { background:rgba(93,74,190,.24); color:#b29bff; }

        .ai-title {
          margin:17px 0 8px;
          font-size:18px;
          font-weight:800;
        }

        .ai-text {
          margin:0;
          color:#6d7890;
          font-size:10px;
          line-height:1.65;
        }

        .dark .ai-text { color:#9badcf; }

        .ai-stats {
          margin-top:18px;
          padding-top:15px;
          border-top:1px solid rgba(136,144,210,.15);
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:12px;
        }

        .ai-label { color:#7c879d; font-size:8px; margin-bottom:4px; }
        .ai-value { font-size:13px; font-weight:800; }

        .ai-button {
          width:100%;
          height:39px;
          margin-top:18px;
          border:0;
          border-radius:9px;
          cursor:pointer;
          color:#fff;
          font-size:10px;
          font-weight:700;
          background:linear-gradient(90deg,#407ff6,#8651ed);
          display:flex;
          align-items:center;
          justify-content:center;
          gap:7px;
        }

        .snapshot {
          margin-top:18px;
          padding:20px;
        }

        .snapshot-row {
          display:flex;
          align-items:center;
          gap:12px;
          padding:11px 0;
        }

        .snapshot-icon {
          width:30px;
          height:30px;
          border-radius:10px;
          display:flex;
          align-items:center;
          justify-content:center;
          color:#6089ee;
          background:rgba(63,116,236,.10);
        }

        .snapshot-label { color:#7e899c; font-size:9px; margin-bottom:3px; }
        .snapshot-value { font-size:12px; font-weight:800; }
        .snapshot-divider { height:1px; background:#edf0f5; }
        .dark .snapshot-divider { background:#19334f; }

        .loading {
          padding:65px 20px;
          text-align:center;
          color:#7d899d;
          font-size:11px;
        }

        .spinner {
          width:28px;
          height:28px;
          margin:0 auto 11px;
          border:3px solid rgba(96,139,235,.15);
          border-top-color:#5e91ff;
          border-radius:50%;
          animation:spin .8s linear infinite;
        }

        @keyframes spin { to { transform:rotate(360deg); } }

        .error {
          margin-bottom:16px;
          padding:11px 13px;
          border-radius:10px;
          color:#d95468;
          background:rgba(231,67,92,.06);
          border:1px solid rgba(231,67,92,.13);
          font-size:10px;
        }

        .modal-overlay {
          position:fixed;
          inset:0;
          z-index:9999;
          padding:20px;
          display:flex;
          align-items:center;
          justify-content:center;
          background:rgba(3,8,20,.58);
          backdrop-filter:blur(8px);
        }

        .modal {
          width:min(520px,100%);
          max-height:calc(100vh - 40px);
          overflow:auto;
          border-radius:20px;
        }

        .modal-header {
          padding:18px 20px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          border-bottom:1px solid #edf0f5;
        }

        .dark .modal-header { border-color:#19334f; }

        .modal-title { margin:0 0 4px; font-size:16px; font-weight:800; }
        .modal-subtitle { margin:0; color:#7d899d; font-size:9px; }

        .close-btn {
          width:34px;
          height:34px;
          border:0;
          border-radius:9px;
          background:transparent;
          color:#7d8da5;
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
        }

        .close-btn:hover { background:#f0f3f8; }
        .dark .close-btn:hover { background:#142844; }

        .modal-body { padding:20px; }

        .form-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:13px;
        }

        .field { display:flex; flex-direction:column; gap:6px; }
        .field.full { grid-column:1/-1; }

        .label {
          color:#6f7d94;
          font-size:9px;
          font-weight:700;
        }

        .dark .label { color:#7791b5; }

        .input {
          width:100%;
          height:42px;
          padding:0 11px;
          border-radius:10px;
          outline:none;
          border:1px solid #dfe5ef;
          background:#f9fafc;
          color:#202b40;
          font-size:11px;
        }

        .dark .input {
          border-color:#24405f;
          background:#08172b;
          color:#eef4ff;
        }

        .input:focus {
          border-color:#617cef;
          box-shadow:0 0 0 3px rgba(97,124,239,.09);
        }

        .emoji-grid {
          display:flex;
          flex-wrap:wrap;
          gap:7px;
        }

        .emoji {
          width:38px;
          height:38px;
          border-radius:9px;
          border:1px solid #e0e5ee;
          background:#fff;
          cursor:pointer;
          font-size:18px;
        }

        .dark .emoji { background:#08172b; border-color:#24405f; }
        .emoji.selected {
          border-color:#6289f5;
          background:rgba(72,119,235,.12);
          box-shadow:0 0 0 2px rgba(72,119,235,.08);
        }

        .form-error {
          margin-top:13px;
          padding:10px 12px;
          border-radius:9px;
          color:#d95468;
          background:rgba(231,67,92,.06);
          border:1px solid rgba(231,67,92,.13);
          font-size:10px;
        }

        .modal-footer {
          padding:14px 20px 20px;
          display:flex;
          justify-content:flex-end;
          gap:8px;
        }

        .secondary,
        .primary {
          min-height:40px;
          padding:0 15px;
          border-radius:9px;
          font-size:10px;
          font-weight:700;
          cursor:pointer;
        }

        .secondary {
          border:1px solid #dce2eb;
          background:transparent;
          color:#66738a;
        }

        .dark .secondary {
          border-color:#29435e;
          color:#7890b2;
        }

        .primary {
          border:0;
          color:#fff;
          background:linear-gradient(90deg,#407ff6,#8256ee);
        }

        .secondary:disabled,
        .primary:disabled { opacity:.55; cursor:not-allowed; }

        .delete-modal {
          width:min(420px,100%);
          border-radius:20px;
          overflow:hidden;
        }

        .delete-top {
          padding:24px 22px 18px;
          text-align:center;
        }

        .delete-icon {
          width:54px;
          height:54px;
          margin:0 auto 13px;
          border-radius:16px;
          display:flex;
          align-items:center;
          justify-content:center;
          color:#e85c70;
          background:rgba(232,92,112,.10);
          border:1px solid rgba(232,92,112,.14);
        }

        .delete-title {
          margin:0 0 7px;
          font-size:17px;
          font-weight:800;
        }

        .delete-text {
          margin:0 auto;
          max-width:320px;
          color:#7b879b;
          font-size:10px;
          line-height:1.65;
        }

        .dark .delete-text { color:#8da3c4; }

        .delete-name {
          display:block;
          margin:12px auto 0;
          padding:10px 12px;
          max-width:330px;
          border-radius:10px;
          color:#d75468;
          background:rgba(232,92,112,.06);
          font-size:11px;
          font-weight:800;
        }

        .delete-actions {
          padding:15px 20px 20px;
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:9px;
        }

        .keep-btn,
        .delete-btn {
          min-height:42px;
          border-radius:10px;
          cursor:pointer;
          font-size:10px;
          font-weight:800;
        }

        .keep-btn {
          border:1px solid #dce2eb;
          color:#66738a;
          background:transparent;
        }

        .dark .keep-btn {
          border-color:#29435e;
          color:#9bb0cf;
        }

        .delete-btn {
          border:0;
          color:#fff;
          background:linear-gradient(135deg,#e85c70,#c84462);
          box-shadow:0 8px 20px rgba(205,68,91,.20);
        }

        .delete-btn:disabled,
        .keep-btn:disabled { opacity:.55; cursor:not-allowed; }

        @media (max-width:1150px) {
          .stats-grid { grid-template-columns:repeat(2,1fr); }
          .main-grid { grid-template-columns:1fr; }
        }

        @media (max-width:760px) {
          .finova-goals-page { padding:18px 15px 30px; }
          .hero-content { align-items:flex-start; flex-direction:column; }
          .gradient-btn { width:100%; }
          .goals-list { grid-template-columns:1fr; }
          .form-grid { grid-template-columns:1fr; }
          .field.full { grid-column:auto; }
        }

        @media (max-width:480px) {
          .stats-grid { grid-template-columns:1fr; }
          .goals-hero { padding:22px 19px; }
          .hero-title { font-size:24px; }
          .goals-header { padding:16px; }
          .goals-list { padding:12px; }
          .overview-card { padding:16px; }
        }
      `}</style>

      <div
        className={`finova-goals-page ${darkMode ? "dark" : "light"}`}
        onClick={() => openMenu !== null && setOpenMenu(null)}
      >
        <section className="goals-hero">
          <div className="hero-content">
            <div>
              <h1 className="hero-title">Your Financial Goals 🎯</h1>
              <p className="hero-subtitle">
                Turn your plans into progress and build the future you want.
              </p>
            </div>

            <button className="gradient-btn" onClick={openAddModal}>
              <Plus size={16} />
              Add New Goal
            </button>
          </div>
        </section>

        {error && !showGoalModal && !showMoneyModal && !deleteGoal && (
          <div className="error">{error}</div>
        )}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue"><Target size={18} /></div>
            <div className="stat-label">Total Goal Target</div>
            <div className="stat-value">{money(summary.totalTarget)}</div>
            <div className="stat-small">
              Across {goals.length} {goals.length === 1 ? "goal" : "goals"}
            </div>
            <div className="stat-decoration" />
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><PiggyBank size={18} /></div>
            <div className="stat-label">Total Saved</div>
            <div className="stat-value">{money(summary.totalSaved)}</div>
            <div className="stat-small">
              {Math.round(summary.progress)}% overall progress
            </div>
            <div className="stat-decoration" />
          </div>

          <div className="stat-card">
            <div className="stat-icon purple"><WalletCards size={18} /></div>
            <div className="stat-label">Monthly Contribution</div>
            <div className="stat-value">{money(summary.totalMonthly)}</div>
            <div className="stat-small">Planned every month</div>
            <div className="stat-decoration" />
          </div>

          <div className="stat-card">
            <div className="stat-icon pink"><Trophy size={18} /></div>
            <div className="stat-label">Completed Goals</div>
            <div className="stat-value">{summary.completed}</div>
            <div className="stat-small">Keep building momentum</div>
            <div className="stat-decoration" />
          </div>
        </section>

        <div className="main-grid">
          <div>
            <section className="panel overview-card">
              <div className="overview-top">
                <div>
                  <h2 className="panel-title">Your Savings Journey</h2>
                  <p className="panel-subtitle">
                    Overall progress across all your goals
                  </p>
                </div>
                <div className="overview-percent">
                  {Math.round(summary.progress)}%
                </div>
              </div>

              <div className="overview-progress">
                <div
                  className="overview-progress-fill"
                  style={{ width: `${summary.progress}%` }}
                />
              </div>

              <div className="overview-bottom">
                <span>Saved <strong>{money(summary.totalSaved)}</strong></span>
                <span>Target <strong>{money(summary.totalTarget)}</strong></span>
              </div>
            </section>

            <section className="panel">
              <div className="goals-header">
                <div>
                  <h2 className="panel-title">My Goals</h2>
                  <p className="panel-subtitle">
                    Track every milestone in one place
                  </p>
                </div>

                <button className="text-action" onClick={openAddModal}>
                  <Plus size={13} />
                  New Goal
                </button>
              </div>

              {loading ? (
                <div className="loading">
                  <div className="spinner" />
                  Loading your goals...
                </div>
              ) : goals.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon"><Target size={26} /></div>
                  <h3>No goals yet</h3>
                  <p>
                    Create your first financial goal and start tracking your
                    savings journey.
                  </p>
                  <button className="gradient-btn" onClick={openAddModal}>
                    <Plus size={15} />
                    Create Your First Goal
                  </button>
                </div>
              ) : (
                <div className="goals-list">
                  {goals.map((goal) => {
                    const status = getStatus(goal);
                    const complete =
                      goal.target > 0 && goal.saved >= goal.target;
                    const remaining = Math.max(goal.target - goal.saved, 0);

                    return (
                      <article className="goal-card" key={goal.id}>
                        <div className="goal-top">
                          <div className="goal-icon">{goal.icon}</div>

                          <div
                            className="menu-wrap"
                            onClick={(event) => event.stopPropagation()}
                          >
                            <button
                              className="menu-button"
                              onClick={() =>
                                setOpenMenu(
                                  openMenu === goal.id ? null : goal.id
                                )
                              }
                              aria-label="Goal options"
                            >
                              <MoreHorizontal size={18} />
                            </button>

                            {openMenu === goal.id && (
                              <div
                                className="goal-menu"
                                onClick={(event) => event.stopPropagation()}
                              >
                                {!complete && (
                                  <button
                                    className="menu-item"
                                    onClick={() => openAddMoney(goal)}
                                  >
                                    <PiggyBank size={13} />
                                    Add Money
                                  </button>
                                )}

                                <button
                                  className="menu-item"
                                  onClick={() => openEditModal(goal)}
                                >
                                  <Edit3 size={13} />
                                  Edit Goal
                                </button>

                                <button
                                  className="menu-item delete"
                                  onClick={() => askDelete(goal)}
                                >
                                  <Trash2 size={13} />
                                  Delete Goal
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="goal-info">
                          <h3 className="goal-name">{goal.name}</h3>
                          <div className="goal-date">
                            <CalendarDays size={11} />
                            {goal.date
                              ? `Target: ${formatDate(goal.date)}`
                              : "No target date"}
                          </div>
                        </div>

                        <div className="money-row">
                          <div>
                            <div className="saved">{money(goal.saved)}</div>
                            <div className="target">of {money(goal.target)}</div>
                          </div>
                          <div className="percentage">
                            {Math.round(goal.percentage)}%
                          </div>
                        </div>

                        <div className="goal-progress">
                          <div
                            className="goal-fill"
                            style={{ width: `${goal.percentage}%` }}
                          />
                        </div>

                        <div className="goal-footer">
                          <div
                            className={`status ${
                              status === "Due soon"
                                ? "due"
                                : status === "Past target"
                                ? "past"
                                : ""
                            }`}
                          >
                            {complete ? (
                              <CheckCircle2 size={12} />
                            ) : status === "Due soon" ? (
                              <Clock3 size={12} />
                            ) : (
                              <Target size={12} />
                            )}
                            {status}
                          </div>

                          {!complete ? (
                            <button
                              className="add-money"
                              onClick={() => openAddMoney(goal)}
                            >
                              + Add Money
                            </button>
                          ) : (
                            <span className="add-money">Goal reached 🎉</span>
                          )}
                        </div>

                        {!complete && remaining > 0 && (
                          <div
                            style={{
                              marginTop: 8,
                              color: darkMode ? "#58769f" : "#8792a5",
                              fontSize: 9,
                            }}
                          >
                            {money(remaining)} remaining
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <aside>
            <section className="ai-panel">
              <div className="ai-badge">
                <Sparkles size={11} />
                Finova AI
              </div>

              <h2 className="ai-title">{aiInsight.title}</h2>
              <p className="ai-text">{aiInsight.text}</p>

              <div className="ai-stats">
                <div>
                  <div className="ai-label">Active Goals</div>
                  <div className="ai-value">{activeGoals.length}</div>
                </div>
                <div>
                  <div className="ai-label">Completed</div>
                  <div className="ai-value">{summary.completed}</div>
                </div>
              </div>

              <button
                className="ai-button"
                onClick={() => navigate("/ai-assistant")}
              >
                Get Personalized Advice
                <ArrowRight size={14} />
              </button>
            </section>

            <section className="panel snapshot">
              <h2 className="panel-title">Goal Snapshot</h2>
              <p className="panel-subtitle">
                A quick look at your financial journey
              </p>

              <div className="snapshot-row">
                <div className="snapshot-icon"><Target size={14} /></div>
                <div>
                  <div className="snapshot-label">Total goals</div>
                  <div className="snapshot-value">{goals.length}</div>
                </div>
              </div>

              <div className="snapshot-divider" />

              <div className="snapshot-row">
                <div className="snapshot-icon"><PiggyBank size={14} /></div>
                <div>
                  <div className="snapshot-label">Total saved</div>
                  <div className="snapshot-value">{money(summary.totalSaved)}</div>
                </div>
              </div>

              <div className="snapshot-divider" />

              <div className="snapshot-row">
                <div className="snapshot-icon"><WalletCards size={14} /></div>
                <div>
                  <div className="snapshot-label">Monthly plan</div>
                  <div className="snapshot-value">{money(summary.totalMonthly)}</div>
                </div>
              </div>

              <div className="snapshot-divider" />

              <div className="snapshot-row">
                <div className="snapshot-icon"><Trophy size={14} /></div>
                <div>
                  <div className="snapshot-label">Overall progress</div>
                  <div className="snapshot-value">
                    {Math.round(summary.progress)}%
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>

        {showGoalModal && (
          <div className="modal-overlay" onClick={closeGoalModal}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2 className="modal-title">
                    {editingGoal ? "Edit Goal" : "Create New Goal"}
                  </h2>
                  <p className="modal-subtitle">
                    Set a target and build your savings plan.
                  </p>
                </div>
                <button className="close-btn" onClick={closeGoalModal}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveGoal}>
                <div className="modal-body">
                  <div className="form-grid">
                    <div className="field full">
                      <label className="label">Goal Name</label>
                      <input
                        className="input"
                        name="name"
                        value={form.name}
                        onChange={handleFormChange}
                        placeholder="e.g. New Laptop"
                        maxLength={100}
                      />
                    </div>

                    <div className="field">
                      <label className="label">Target Amount</label>
                      <input
                        className="input"
                        type="number"
                        min="1"
                        name="target"
                        value={form.target}
                        onChange={handleFormChange}
                        placeholder="₹50,000"
                      />
                    </div>

                    <div className="field">
                      <label className="label">Already Saved</label>
                      <input
                        className="input"
                        type="number"
                        min="0"
                        name="saved"
                        value={form.saved}
                        onChange={handleFormChange}
                        placeholder="₹5,000"
                      />
                    </div>

                    <div className="field">
                      <label className="label">Monthly Contribution</label>
                      <input
                        className="input"
                        type="number"
                        min="0"
                        name="monthly"
                        value={form.monthly}
                        onChange={handleFormChange}
                        placeholder="₹5,000"
                      />
                    </div>

                    <div className="field">
                      <label className="label">Target Date</label>
                      <input
                        className="input"
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="field full">
                      <label className="label">Choose Goal Icon</label>
                      <div className="emoji-grid">
                        {icons.map((icon) => (
                          <button
                            type="button"
                            key={icon}
                            className={`emoji ${
                              form.icon === icon ? "selected" : ""
                            }`}
                            onClick={() =>
                              setForm((prev) => ({ ...prev, icon }))
                            }
                          >
                            {icon}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {error && <div className="form-error">{error}</div>}
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="secondary"
                    onClick={closeGoalModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button className="primary" disabled={saving}>
                    {saving
                      ? "Saving..."
                      : editingGoal
                      ? "Save Changes"
                      : "Create Goal"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showMoneyModal && selectedGoal && (
          <div className="modal-overlay" onClick={closeMoneyModal}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2 className="modal-title">Add Money 💰</h2>
                  <p className="modal-subtitle">
                    Add savings to "{selectedGoal.name}".
                  </p>
                </div>
                <button className="close-btn" onClick={closeMoneyModal}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddMoney}>
                <div className="modal-body">
                  <div
                    style={{
                      padding: 15,
                      borderRadius: 12,
                      marginBottom: 15,
                      background: darkMode ? "#08172b" : "#f6f8fc",
                      border: `1px solid ${
                        darkMode ? "#203c5b" : "#e2e7ef"
                      }`,
                    }}
                  >
                    <div
                      style={{
                        color: darkMode ? "#718bb0" : "#7d899d",
                        fontSize: 9,
                        marginBottom: 5,
                      }}
                    >
                      Current Savings
                    </div>
                    <div style={{ fontSize: 21, fontWeight: 800 }}>
                      {money(selectedGoal.saved)}
                    </div>
                    <div
                      style={{
                        color: darkMode ? "#718bb0" : "#7d899d",
                        fontSize: 9,
                        marginTop: 3,
                      }}
                    >
                      Target: {money(selectedGoal.target)}
                    </div>
                  </div>

                  <div className="field">
                    <label className="label">Amount to Add</label>
                    <input
                      className="input"
                      type="number"
                      min="1"
                      step="1"
                      max={
                        selectedGoal.target > selectedGoal.saved
                          ? selectedGoal.target - selectedGoal.saved
                          : undefined
                      }
                      value={addAmount}
                      onChange={(e) => {
                        setAddAmount(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="₹5,000"
                      autoFocus
                    />
                  </div>

                  {error && <div className="form-error">{error}</div>}
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="secondary"
                    onClick={closeMoneyModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="primary"
                    disabled={saving || !addAmount || Number(addAmount) <= 0}
                  >
                    {saving ? "Updating..." : "Add Savings"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deleteGoal && (
          <div className="modal-overlay" onClick={closeDeleteModal}>
            <div
              className="delete-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="delete-top">
                <div className="delete-icon">
                  <AlertTriangle size={25} />
                </div>

                <h2 className="delete-title">Delete this goal?</h2>

                <p className="delete-text">
                  This will permanently remove this financial goal and its
                  progress from your account. This action cannot be undone.
                </p>

                <span className="delete-name">{deleteGoal.name}</span>
              </div>

              <div className="delete-actions">
                <button
                  className="keep-btn"
                  onClick={closeDeleteModal}
                  disabled={deleting}
                >
                  Keep Goal
                </button>

                <button
                  className="delete-btn"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete Goal"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
