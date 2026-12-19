import {
  AlertCircle,
  Car,
  Check,
  ChevronDown,
  Film,
  Home,
  MoreHorizontal,
  Pencil,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Utensils,
  WalletCards,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";

const COLORS = ["orange", "purple", "blue", "yellow", "pink", "green"];

const CATEGORY_STYLES = {
  "Food & Dining": { icon: Utensils, color: "orange" },
  Food: { icon: Utensils, color: "orange" },

  Shopping: { icon: ShoppingBag, color: "purple" },

  Transportation: { icon: Car, color: "blue" },
  Transport: { icon: Car, color: "blue" },
  Travel: { icon: Car, color: "blue" },

  "Bills & Utilities": { icon: Zap, color: "yellow" },
  Bills: { icon: Zap, color: "yellow" },
  Utilities: { icon: Zap, color: "yellow" },

  Entertainment: { icon: Film, color: "pink" },

  Home: { icon: Home, color: "green" },
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const detectDarkTheme = () => {
  if (typeof document === "undefined") return false;

  const html = document.documentElement;
  const body = document.body;

  // An explicit theme on the document takes priority over storage.
  // This prevents an old localStorage value from forcing this page
  // into dark mode while the rest of Finova is in light mode.
  const explicitValues = [
    html.getAttribute("data-theme"),
    body.getAttribute("data-theme"),
    html.getAttribute("data-mode"),
    body.getAttribute("data-mode"),
  ].filter(Boolean).map((value) => value.toLowerCase());

  if (explicitValues.includes("light")) return false;
  if (explicitValues.includes("dark")) return true;

  const htmlDark = html.classList.contains("dark");
  const bodyDark = body.classList.contains("dark");
  const htmlLight = html.classList.contains("light");
  const bodyLight = body.classList.contains("light");

  if (htmlLight || bodyLight) return false;
  if (htmlDark || bodyDark) return true;

  // Only use stored settings when the document has no explicit theme.
  try {
    const storedThemes = [
      localStorage.getItem("finova-theme"),
      localStorage.getItem("theme"),
    ].filter(Boolean).map((value) => value.toLowerCase());

    if (storedThemes.includes("light")) return false;
    return storedThemes.includes("dark");
  } catch {
    return false;
  }
};

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const getCategoryStyle = (category) => {
  const exact = CATEGORY_STYLES[category];

  if (exact) return exact;

  const normalized = String(category || "")
    .trim()
    .toLowerCase();

  if (
    normalized.includes("food") ||
    normalized.includes("dining") ||
    normalized.includes("restaurant")
  ) {
    return { icon: Utensils, color: "orange" };
  }

  if (normalized.includes("shop")) {
    return { icon: ShoppingBag, color: "purple" };
  }

  if (
    normalized.includes("transport") ||
    normalized.includes("travel") ||
    normalized.includes("uber") ||
    normalized.includes("taxi")
  ) {
    return { icon: Car, color: "blue" };
  }

  if (
    normalized.includes("bill") ||
    normalized.includes("utility") ||
    normalized.includes("electric")
  ) {
    return { icon: Zap, color: "yellow" };
  }

  if (
    normalized.includes("entertain") ||
    normalized.includes("movie") ||
    normalized.includes("film")
  ) {
    return { icon: Film, color: "pink" };
  }

  if (normalized.includes("home")) {
    return { icon: Home, color: "green" };
  }

  return {
    icon: WalletCards,
    color: "blue",
  };
};

/*
===========================================================
CATEGORY NORMALIZATION
===========================================================
This allows transactions such as:

Food
Food & Dining
Food and Dining
Dining

to contribute to the same budget category.
*/

const normalizeCategory = (value) => {
  const category = String(value || "")
    .trim()
    .toLowerCase();

  if (
    category.includes("food") ||
    category.includes("dining") ||
    category.includes("restaurant")
  ) {
    return "food";
  }

  if (category.includes("shop")) {
    return "shopping";
  }

  if (
    category.includes("transport") ||
    category.includes("travel") ||
    category.includes("uber") ||
    category.includes("taxi")
  ) {
    return "transportation";
  }

  if (
    category.includes("bill") ||
    category.includes("utility") ||
    category.includes("electric")
  ) {
    return "bills";
  }

  if (
    category.includes("entertain") ||
    category.includes("movie") ||
    category.includes("film")
  ) {
    return "entertainment";
  }

  if (category.includes("home")) {
    return "home";
  }

  return category;
};

const isProfileSetupTransaction = (transaction) => {
  const source = String(transaction?.source || "")
    .trim()
    .toLowerCase()
    .replaceAll("_", "-");

  const onboardingKey = String(transaction?.onboardingKey || "")
    .trim()
    .toLowerCase();

  const description = String(transaction?.description || "")
    .trim()
    .toLowerCase();

  return (
    source === "profile-setup" ||
    onboardingKey.startsWith("profile-setup-") ||
    (description.includes("initial monthly") &&
      description.includes("profile setup"))
  );
};

const isExpenseTransaction = (transaction) => {
  // Profile Setup creates a starting financial snapshot. It is not
  // a real purchase and must not be counted as monthly spending.
  if (isProfileSetupTransaction(transaction)) return false;

  const type = String(
    transaction?.type ||
      transaction?.transactionType ||
      transaction?.kind ||
      ""
  )
    .trim()
    .toLowerCase();

  // Count only records explicitly marked as expenses. Treating an
  // unknown/missing type as an expense can accidentally count income.
  return ["expense", "debit", "spending"].includes(type);
};

const getTransactionDate = (transaction) => {
  return (
    transaction?.date ||
    transaction?.transactionDate ||
    transaction?.createdAt ||
    transaction?.created_at ||
    null
  );
};

const getTransactionAmount = (transaction) => {
  return Number(
    transaction?.amount ??
      transaction?.value ??
      transaction?.total ??
      transaction?.price ??
      0
  );
};

const getTransactionCategory = (transaction) => {
  return (
    transaction?.category ||
    transaction?.expenseCategory ||
    transaction?.typeCategory ||
    transaction?.name ||
    "Other"
  );
};

const isCurrentMonthTransaction = (
  transaction,
  month,
  year
) => {
  const rawDate = getTransactionDate(transaction);

  if (!rawDate) return false;

  const date = new Date(rawDate);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return (
    date.getMonth() + 1 === month &&
    date.getFullYear() === year
  );
};

const styles = `
  .finova-budget-page {
    --bg: #07111f;
    --surface: #0c1a2d;
    --surface-2: #101f37;
    --surface-3: #08162a;
    --border: rgba(104, 143, 196, 0.20);
    --text: #f3f7ff;
    --text-soft: #a5b6d0;
    --muted: #7185a4;
    --primary: #5b7cff;
    --primary-2: #8b5cf6;
    --success: #19c995;
    --danger: #ef667c;
    --warning: #f59e0b;
    --shadow: 0 18px 50px rgba(0, 0, 0, 0.20);

    width: 100%;
    min-height: 100%;
    padding: 4px 2px 34px;
    color: var(--text);

    background:
      radial-gradient(
        circle at 0% 0%,
        rgba(91,124,255,.08),
        transparent 25%
      ),
      radial-gradient(
        circle at 100% 0%,
        rgba(139,92,246,.07),
        transparent 23%
      );

    font-family:
      Inter,
      system-ui,
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif;

    box-sizing: border-box;
  }

  .finova-budget-page *,
  .finova-budget-page *::before,
  .finova-budget-page *::after {
    box-sizing: border-box;
  }

  .finova-budget-page.light {
    --bg: #f5f7fc;
    --surface: #ffffff;
    --surface-2: #f8faff;
    --surface-3: #f2f5fb;
    --border: #dfe6f3;
    --text: #1a2c52;
    --text-soft: #61718d;
    --muted: #8a98ad;
    --primary: #4f7cff;
    --primary-2: #7959ef;
    --success: #0da980;
    --danger: #e55e76;
    --warning: #d9900b;
    --shadow: 0 14px 35px rgba(54, 72, 112, .08);

    background:
      radial-gradient(
        circle at 3% 0%,
        rgba(79,124,255,.09),
        transparent 27%
      ),
      radial-gradient(
        circle at 96% 0%,
        rgba(139,92,246,.07),
        transparent 25%
      ),
      #f5f7fc;
  }

  .budget-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 20px;
  }

  .budget-kicker {
    margin-bottom: 6px;
    color: var(--primary);
    font-size: 8px;
    font-weight: 800;
    letter-spacing: 1.6px;
  }

  .budget-header h1 {
    margin: 0;
    font-size: 28px;
    line-height: 1.1;
    font-weight: 850;
    letter-spacing: -.8px;

    background:
      linear-gradient(
        90deg,
        var(--text),
        #6f93ff 55%,
        #a26cf5 85%,
        #ec72b6
      );

    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .finova-budget-page.light .budget-header h1 {
    background: linear-gradient(90deg, #1a2c52, #4f7cff 55%, #7959ef 85%, #d653a6);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .budget-header p {
    margin: 7px 0 0;
    color: var(--text-soft);
    font-size: 10px;
  }

  .budget-add-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;

    min-height: 40px;
    padding: 0 16px;

    border: 0;
    border-radius: 11px;

    background:
      linear-gradient(
        110deg,
        #3f82f5,
        #725cf5 55%,
        #a855f7
      );

    color: #fff;
    font-size: 10px;
    font-weight: 800;
    cursor: pointer;

    box-shadow:
      0 10px 25px rgba(79,124,255,.22);

    transition:
      transform .18s ease,
      box-shadow .18s ease;
  }

  .budget-add-btn:hover {
    transform: translateY(-1px);
    box-shadow:
      0 14px 30px rgba(79,124,255,.30);
  }

  .budget-add-btn:active {
    transform: translateY(0);
  }

  .budget-error {
    display: flex;
    align-items: center;
    gap: 8px;

    margin-bottom: 13px;
    padding: 10px 12px;

    border: 1px solid rgba(239,102,124,.18);
    border-radius: 10px;

    background: rgba(239,102,124,.08);
    color: var(--danger);
    font-size: 9px;
  }

  .budget-error span {
    flex: 1;
  }

  .budget-error button {
    display: grid;
    place-items: center;

    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .budget-summary-grid {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    gap: 13px;
    margin-bottom: 14px;
  }

  .summary-card {
    position: relative;

    min-height: 126px;
    padding: 18px;
    overflow: hidden;

    border: 1px solid var(--border);
    border-radius: 17px;

    background:
      linear-gradient(
        145deg,
        var(--surface),
        var(--surface-2)
      );

    box-shadow: var(--shadow);
  }

  .summary-card::before {
    content: "";

    position: absolute;
    left: 18px;
    right: 18px;
    top: 0;

    height: 3px;
    border-radius: 0 0 10px 10px;

    background:
      linear-gradient(
        90deg,
        #4f7cff,
        #8b5cf6,
        #ec4899
      );
  }

  .summary-spent::before {
    background:
      linear-gradient(
        90deg,
        #10b981,
        #22d3ee
      );
  }

  .summary-remaining::before {
    background:
      linear-gradient(
        90deg,
        #4f7cff,
        #a855f7
      );
  }

  .summary-top {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }

  .summary-label {
    display: block;
    color: var(--text-soft);
    font-size: 9px;
    font-weight: 750;
  }

  .summary-card strong {
    display: block;
    margin-top: 13px;

    color: var(--text);
    font-size: 22px;
    line-height: 1;
    font-weight: 850;
    letter-spacing: -.5px;
  }

  .summary-spent strong {
    color: var(--success);
  }

  .summary-remaining strong {
    color: #8ea5ff;
  }

  .summary-card small {
    display: block;
    margin-top: 7px;
    color: var(--muted);
    font-size: 8px;
  }

  .summary-icon {
    flex: 0 0 auto;

    width: 35px;
    height: 35px;

    display: grid;
    place-items: center;

    border-radius: 10px;
  }

  .summary-icon.blue {
    color: #5b8dff;
    background: rgba(79,124,255,.12);
  }

  .summary-icon.green {
    color: #18d39a;
    background: rgba(16,185,129,.12);
  }

  .summary-icon.purple {
    color: #a78bfa;
    background: rgba(139,92,246,.12);
  }

  .summary-line {
    display: flex;
    justify-content: space-between;
    gap: 10px;

    margin-top: 15px;
    padding-top: 9px;

    border-top: 1px solid var(--border);

    color: var(--muted);
    font-size: 8px;
  }

  .budget-feature-grid {
    display: grid;
    grid-template-columns: 1.2fr .8fr;
    gap: 14px;
    margin-bottom: 20px;
  }

  .budget-overview-card,
  .ai-card {
    position: relative;

    min-height: 290px;
    padding: 20px;
    overflow: hidden;

    border: 1px solid var(--border);
    border-radius: 19px;

    background:
      linear-gradient(
        145deg,
        var(--surface),
        var(--surface-2)
      );

    box-shadow: var(--shadow);
  }

  .ai-card {
    background:
      linear-gradient(
        145deg,
        #101d34,
        #121d36
      );
  }

  .light .ai-card {
    background:
      radial-gradient(
        circle at 95% 5%,
        rgba(139,92,246,.13),
        transparent 36%
      ),
      linear-gradient(
        145deg,
        #fff,
        #f7f5ff
      );

    border-color:
      rgba(139,92,246,.17);
  }

  .feature-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;

    position: relative;
    z-index: 2;
  }

  .feature-title {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .feature-icon {
    width: 34px;
    height: 34px;

    flex: 0 0 auto;

    display: grid;
    place-items: center;

    border-radius: 10px;
  }

  .feature-icon.blue {
    color: #4f82ff;
    background: rgba(79,124,255,.11);
  }

  .feature-icon.purple {
    color: #9b78ff;
    background: rgba(139,92,246,.12);
  }

  .feature-title h2 {
    margin: 0;

    font-size: 11px;
    font-weight: 800;
    color: var(--text);
  }

  .feature-title p {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 8px;
  }

  .month-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;

    padding: 7px 9px;

    border: 1px solid var(--border);
    border-radius: 9px;

    background: var(--surface);
    color: var(--text-soft);

    font-size: 8px;
    font-weight: 750;

    white-space: nowrap;
  }

  .ring-area {
    position: relative;

    width: 160px;
    height: 160px;

    margin: 17px auto 12px;
  }

  .budget-ring {
    width: 160px;
    height: 160px;

    transform: rotate(-90deg);
  }

  .ring-bg {
    fill: none;
    stroke: var(--border);
    stroke-width: 12;
  }

  .ring-progress {
    fill: none;
    stroke: var(--primary);
    stroke-width: 12;
    stroke-linecap: round;

    transition:
      stroke-dashoffset .6s ease;
  }

  .ring-center {
    position: absolute;
    inset: 0;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .ring-center strong {
    color: var(--text);
    font-size: 24px;
    font-weight: 850;
  }

  .ring-center span {
    margin-top: 3px;
    color: var(--muted);
    font-size: 8px;
  }

  .overview-metrics {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .overview-metrics > div {
    padding: 8px 9px;

    border: 1px solid var(--border);
    border-radius: 9px;

    background: rgba(255,255,255,.025);
  }

  .light .overview-metrics > div {
    background: rgba(255,255,255,.72);
  }

  .overview-metrics span {
    display: block;
    color: var(--muted);
    font-size: 7px;
  }

  .overview-metrics strong {
    display: block;

    margin-top: 4px;

    color: var(--text);
    font-size: 9px;
  }

  .overview-metrics .remaining-metric strong {
    color: var(--success);
  }

  .ai-glow {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
  }

  .glow-one {
    width: 190px;
    height: 190px;

    top: -110px;
    right: -75px;

    background: rgba(139,92,246,.12);
  }

  .glow-two {
    width: 130px;
    height: 130px;

    bottom: -75px;
    left: -55px;

    background: rgba(34,211,238,.05);
  }

  .ai-header {
    position: relative;
    z-index: 2;
  }

  .ai-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;

    padding: 6px 8px;

    border: 1px solid rgba(139,92,246,.13);
    border-radius: 20px;

    background: rgba(139,92,246,.09);
    color: #9b7aff;

    font-size: 7px;
    font-weight: 850;
    white-space: nowrap;
  }

  .light .ai-badge {
    color: #735df4;
  }

  .ai-content {
    position: relative;
    z-index: 2;

    margin-top: 27px;
  }

  .ai-content h2 {
    max-width: 460px;

    margin: 0;

    color: var(--text);
    font-size: 20px;
    line-height: 1.35;
    font-weight: 820;
    letter-spacing: -.5px;
  }

  .ai-content h2 span {
    color: #8e78ff;
  }

  .light .ai-content h2 span {
    color: #695df1;
  }

  .ai-content p {
    max-width: 500px;

    margin: 11px 0 0;

    color: var(--text-soft);
    font-size: 9px;
    line-height: 1.75;
  }

  .ai-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 18px;
  }

  .primary-small,
  .secondary-small {
    min-height: 32px;
    padding: 0 12px;

    border-radius: 8px;

    font-size: 8px;
    font-weight: 750;
    cursor: pointer;
  }

  .primary-small {
    border: 0;
    background: var(--primary);
    color: #fff;
  }

  .secondary-small {
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-soft);
  }

  .category-section {
    margin-top: 4px;
  }

  .section-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 12px;
  }

  .section-heading h2 {
    margin: 0;
    color: var(--text);
    font-size: 14px;
    font-weight: 820;
  }

  .section-heading p {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 8px;
  }

  .section-month {
    margin-bottom: 1px;
  }

  .budget-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 13px;
  }

  .budget-card {
    position: relative;

    padding: 17px;

    border: 1px solid var(--border);
    border-radius: 16px;

    background:
      linear-gradient(
        145deg,
        var(--surface),
        var(--surface-2)
      );

    box-shadow: var(--shadow);

    transition:
      transform .18s ease,
      border-color .18s ease,
      box-shadow .18s ease;
  }

  .budget-card:hover {
    transform: translateY(-2px);
    border-color: rgba(139,92,246,.30);
    box-shadow: 0 18px 38px rgba(0,0,0,.16);
  }

  .light .budget-card:hover {
    box-shadow:
      0 18px 38px rgba(54,72,112,.11);
  }

  .budget-card-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }

  .category-title {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .category-icon {
    width: 35px;
    height: 35px;

    flex: 0 0 auto;

    display: grid;
    place-items: center;

    border-radius: 10px;
  }

  .category-icon.orange {
    color: #f97316;
    background: rgba(249,115,22,.12);
  }

  .category-icon.purple {
    color: #8b5cf6;
    background: rgba(139,92,246,.12);
  }

  .category-icon.blue {
    color: #3b82f6;
    background: rgba(59,130,246,.12);
  }

  .category-icon.yellow {
    color: #ca8a04;
    background: rgba(234,179,8,.13);
  }

  .category-icon.pink {
    color: #ec4899;
    background: rgba(236,72,153,.12);
  }

  .category-icon.green {
    color: #22c55e;
    background: rgba(34,197,94,.12);
  }

  .category-title strong {
    display: block;

    overflow: hidden;

    color: var(--text);
    font-size: 10px;
    font-weight: 800;

    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .category-title span {
    display: block;

    margin-top: 3px;

    color: var(--muted);
    font-size: 8px;
  }

  .finova-budget-menu-wrap {
    position: relative;
  }

  .more-btn {
    width: 29px;
    height: 29px;

    display: grid;
    place-items: center;

    border: 0;
    border-radius: 8px;

    background: transparent;
    color: var(--muted);

    cursor: pointer;
  }

  .more-btn:hover {
    background: var(--surface-3);
    color: var(--text);
  }

  .budget-menu {
    position: absolute;

    top: 34px;
    right: 0;

    z-index: 50;

    width: 128px;
    padding: 5px;

    border: 1px solid var(--border);
    border-radius: 10px;

    background: var(--surface);

    box-shadow:
      0 18px 40px rgba(0,0,0,.18);
  }

  .budget-menu button {
    width: 100%;

    display: flex;
    align-items: center;
    gap: 7px;

    padding: 8px;

    border: 0;
    border-radius: 7px;

    background: transparent;
    color: var(--text-soft);

    font-size: 8px;
    text-align: left;

    cursor: pointer;
  }

  .budget-menu button:hover {
    background: var(--surface-3);
    color: var(--text);
  }

  .budget-menu button.delete:hover {
    background: rgba(239,102,124,.08);
    color: var(--danger);
  }

  .amount-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 10px;

    margin-top: 19px;
  }

  .amount-row > div:first-child strong {
    display: block;

    color: var(--text);
    font-size: 15px;
    font-weight: 850;
  }

  .amount-row > div:first-child span {
    display: block;

    margin-top: 3px;

    color: var(--muted);
    font-size: 8px;
  }

  .limit-text {
    color: var(--muted);
    font-size: 8px;
    text-align: right;
  }

  .limit-text strong {
    color: var(--text-soft);
    font-size: 9px;
  }

  .progress-track {
    height: 7px;

    margin-top: 14px;

    overflow: hidden;

    border-radius: 20px;

    background: var(--surface-3);
  }

  .progress-fill {
    height: 100%;

    border-radius: inherit;

    background: var(--primary);

    transition:
      width .5s ease;
  }

  .progress-fill.warning {
    background: var(--warning);
  }

  .progress-fill.danger {
    background: var(--danger);
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;

    margin-top: 10px;
  }

  .percent,
  .status {
    font-size: 8px;
    font-weight: 800;
  }

  .percent.safe,
  .status.safe {
    color: var(--success);
  }

  .percent.warning,
  .status.warning {
    color: var(--warning);
  }

  .percent.danger,
  .status.danger {
    color: var(--danger);
  }

  .status {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 650;
  }

  .state-card {
    grid-column: 1 / -1;

    min-height: 160px;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 9px;

    border: 1px dashed var(--border);
    border-radius: 16px;

    color: var(--muted);
    font-size: 9px;
    text-align: center;

    background: var(--surface);
  }

  .empty-icon {
    width: 46px;
    height: 46px;

    display: grid;
    place-items: center;

    border-radius: 13px;

    color: var(--primary);
    background: rgba(79,124,255,.10);
  }

  .empty-state h3 {
    margin: 2px 0 0;
    color: var(--text);
    font-size: 13px;
  }

  .empty-state p {
    max-width: 360px;

    margin: 0 0 6px;

    color: var(--muted);
    font-size: 8px;
    line-height: 1.6;
  }

  .empty-state .budget-add-btn {
    min-height: 34px;
    font-size: 8px;
  }

  .spinner {
    width: 24px;
    height: 24px;

    border: 3px solid var(--border);
    border-top-color: var(--primary);

    border-radius: 50%;

    animation:
      budgetSpin .7s linear infinite;
  }

  @keyframes budgetSpin {
    to {
      transform: rotate(360deg);
    }
  }

  .budget-modal-overlay {
    position: fixed;
    inset: 0;

    z-index: 9999;

    display: flex;
    align-items: center;
    justify-content: center;

    padding: 20px;

    background: rgba(2,8,20,.68);

    backdrop-filter: blur(8px);
  }

  .light .budget-modal-overlay {
    background: rgba(28,41,68,.30);
  }

  .budget-modal {
    width: min(470px, 100%);
    max-height: 90vh;

    overflow-y: auto;

    border: 1px solid var(--border);
    border-radius: 20px;

    background: var(--surface);

    box-shadow:
      0 35px 90px rgba(0,0,0,.32);

    animation:
      budgetModalIn .18s ease-out;
  }

  @keyframes budgetModalIn {
    from {
      opacity: 0;
      transform: translateY(12px) scale(.98);
    }

    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .modal-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;

    padding: 20px 21px;

    border-bottom: 1px solid var(--border);
  }

  .modal-kicker {
    display: block;

    margin-bottom: 5px;

    color: var(--primary);

    font-size: 7px;
    font-weight: 850;
    letter-spacing: 1.2px;
  }

  .modal-header h2 {
    margin: 0;

    color: var(--text);

    font-size: 16px;
    font-weight: 820;
  }

  .modal-header p {
    margin: 5px 0 0;

    color: var(--muted);

    font-size: 8px;
  }

  .modal-close {
    width: 31px;
    height: 31px;

    display: grid;
    place-items: center;

    flex: 0 0 auto;

    border: 1px solid var(--border);
    border-radius: 9px;

    background: var(--surface-3);
    color: var(--text-soft);

    cursor: pointer;
  }

  .modal-close:hover {
    color: var(--text);
  }

  .modal-close:disabled {
    opacity: .5;
    cursor: not-allowed;
  }

  .modal-body {
    padding: 20px 21px 7px;
  }

  .form-group {
    margin-bottom: 15px;
  }

  .form-group.full {
    width: 100%;
  }

  .form-group label {
    display: block;

    margin-bottom: 7px;

    color: var(--text-soft);

    font-size: 9px;
    font-weight: 750;
  }

  .form-input {
    width: 100%;
    height: 41px;

    padding: 0 11px;

    border: 1px solid var(--border);
    border-radius: 9px;

    outline: none;

    background: var(--surface-3);
    color: var(--text);

    font: inherit;
    font-size: 10px;

    transition:
      border-color .15s ease,
      box-shadow .15s ease;
  }

  .form-input::placeholder {
    color: var(--muted);
  }

  .form-input:focus {
    border-color: var(--primary);

    box-shadow:
      0 0 0 3px rgba(79,124,255,.11);
  }

  .form-input[readonly] {
    opacity: .9;
    cursor: default;
  }

  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 11px;
  }

  .currency-input {
    position: relative;
  }

  .currency-input > span {
    position: absolute;

    z-index: 1;

    left: 11px;
    top: 50%;

    transform: translateY(-50%);

    color: var(--text-soft);

    font-size: 10px;
    font-weight: 750;
  }

  .with-currency {
    padding-left: 25px;
  }

  .color-picker {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .color-dot {
    width: 30px;
    height: 30px;

    display: grid;
    place-items: center;

    border: 2px solid transparent;
    border-radius: 9px;

    color: #fff;

    cursor: pointer;

    transition:
      transform .15s ease;
  }

  .color-dot:hover {
    transform: translateY(-1px);
  }

  .color-dot.selected {
    border-color: var(--text);

    box-shadow:
      0 0 0 2px var(--surface);

    outline:
      1px solid var(--text);
  }

  .color-dot.orange {
    background: #f97316;
  }

  .color-dot.purple {
    background: #8b5cf6;
  }

  .color-dot.blue {
    background: #3b82f6;
  }

  .color-dot.yellow {
    background: #eab308;
  }

  .color-dot.pink {
    background: #ec4899;
  }

  .color-dot.green {
    background: #22c55e;
  }

  .form-error {
    display: flex;
    align-items: center;
    gap: 7px;

    margin: 2px 0 13px;
    padding: 9px 10px;

    border: 1px solid rgba(239,102,124,.17);
    border-radius: 9px;

    background: rgba(239,102,124,.07);
    color: var(--danger);

    font-size: 8px;
  }

  .budget-preview {
    display: flex;
    align-items: center;
    gap: 9px;

    padding: 11px;
    margin-bottom: 8px;

    border: 1px solid var(--border);
    border-radius: 11px;

    background: var(--surface-2);
  }

  .preview-icon-wrap {
    width: 34px;
    height: 34px;

    display: grid;
    place-items: center;

    border-radius: 9px;

    color: var(--primary);
    background: rgba(79,124,255,.10);
  }

  .budget-preview strong {
    display: block;

    color: var(--text);

    font-size: 9px;
  }

  .budget-preview span {
    display: block;

    margin-top: 3px;

    color: var(--muted);

    font-size: 8px;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;

    padding: 14px 21px 20px;
  }

  .cancel-btn,
  .save-btn {
    min-height: 38px;

    padding: 0 14px;

    border-radius: 9px;

    font-size: 9px;
    font-weight: 750;

    cursor: pointer;
  }

  .cancel-btn {
    border: 1px solid var(--border);
    background: var(--surface-3);
    color: var(--text-soft);
  }

  .save-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;

    border: 0;

    background:
      linear-gradient(
        110deg,
        #3f82f5,
        #725cf5
      );

    color: #fff;
  }

  .cancel-btn:disabled,
  .save-btn:disabled {
    opacity: .55;
    cursor: not-allowed;
  }

  @media (max-width: 1100px) {
    .budget-summary-grid {
      grid-template-columns: 1fr 1fr;
    }

    .summary-main {
      grid-column: span 2;
    }

    .budget-feature-grid {
      grid-template-columns: 1fr;
    }

    .budget-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 700px) {
    .finova-budget-page {
      padding: 2px 0 25px;
    }

    .budget-header {
      align-items: flex-start;
      flex-direction: column;
    }

    .budget-add-btn {
      width: 100%;
    }

    .budget-summary-grid {
      grid-template-columns: 1fr;
    }

    .summary-main {
      grid-column: auto;
    }

    .budget-grid {
      grid-template-columns: 1fr;
    }

    .section-heading {
      align-items: flex-start;
      flex-direction: column;
    }

    .section-month {
      width: 100%;
      justify-content: space-between;
    }
  }

  .delete-budget-modal {
    width: min(430px, 100%);
    overflow: hidden;
  }

  .delete-budget-content {
    padding: 22px;
  }

  .delete-budget-icon {
    width: 46px;
    height: 46px;
    display: grid;
    place-items: center;
    margin-bottom: 14px;
    border-radius: 14px;
    background: rgba(239, 68, 68, .12);
    color: #ef4444;
  }

  .delete-budget-content h3 {
    margin: 0 0 7px;
    color: var(--text);
    font-size: 17px;
    font-weight: 820;
  }

  .delete-budget-content p {
    margin: 0;
    color: var(--muted);
    font-size: 10px;
    line-height: 1.6;
  }

  .delete-budget-summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 18px;
    padding: 13px 14px;
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface-3);
  }

  .delete-budget-summary span {
    color: var(--muted);
    font-size: 9px;
  }

  .delete-budget-summary strong {
    color: var(--text);
    font-size: 12px;
  }

  .delete-budget-actions {
    display: flex;
    justify-content: flex-end;
    gap: 9px;
    margin-top: 20px;
  }

  .delete-budget-actions button {
    min-width: 100px;
    height: 38px;
    padding: 0 14px;
    border-radius: 10px;
    border: 1px solid var(--border);
    font: inherit;
    font-size: 10px;
    font-weight: 750;
    cursor: pointer;
  }

  .delete-budget-cancel {
    background: var(--surface-3);
    color: var(--text-soft);
  }

  .delete-budget-confirm {
    border-color: #ef4444 !important;
    background: #ef4444;
    color: white;
  }

  .delete-budget-actions button:disabled {
    opacity: .55;
    cursor: not-allowed;
  }

  @media (max-width: 520px) {
    .budget-header h1 {
      font-size: 24px;
    }

    .budget-overview-card,
    .ai-card {
      padding: 16px;
    }

    .overview-metrics {
      grid-template-columns: 1fr;
    }

    .overview-metrics > div {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .form-grid {
      grid-template-columns: 1fr;
    }

    .budget-modal-overlay {
      align-items: flex-end;
      padding: 0;
    }

    .budget-modal {
      max-height: 92vh;
      border-radius: 21px 21px 0 0;
    }

    .modal-footer {
      padding-bottom: 18px;
    }
  }
`;

/* =========================================================
   BUDGET PAGE
========================================================= */

function Budget() {
  const today = new Date();

  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();

  const [budgets, setBudgets] = useState([]);

  const [profileData, setProfileData] = useState(null);

  const [transactions, setTransactions] = useState([]);

  const [showModal, setShowModal] = useState(false);

  const [editingBudget, setEditingBudget] = useState(null);

  const [deletingBudget, setDeletingBudget] = useState(null);

  const [deleting, setDeleting] = useState(false);

  const [menuId, setMenuId] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [isDark, setIsDark] = useState(
    detectDarkTheme
  );

  /* =========================================================
     THEME
  ========================================================= */

  useEffect(() => {
    const updateTheme = () => {
      setIsDark(detectDarkTheme());
    };

    updateTheme();

    const observer = new MutationObserver(
      updateTheme
    );

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [
        "class",
        "data-theme",
        "data-mode",
      ],
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: [
        "class",
        "data-theme",
        "data-mode",
      ],
    });

    const interval = window.setInterval(
      updateTheme,
      500
    );

    return () => {
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, []);

  /* =========================================================
     EXTRACT ARRAY FROM API RESPONSE
  ========================================================= */

  const extractArray = (response) => {
    const data = response?.data;

    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.transactions)) {
      return data.transactions;
    }

    if (Array.isArray(data?.budgets)) {
      return data.budgets;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.data?.transactions)) {
      return data.data.transactions;
    }

    if (Array.isArray(data?.data?.budgets)) {
      return data.data.budgets;
    }

    return [];
  };

  /* =========================================================
     FETCH ALL FINANCIAL DATA

     1. Profile Setup data
     2. Budgets
     3. Transactions
  ========================================================= */

  const fetchFinancialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        profileResponse,
        budgetResponse,
        transactionResponse,
      ] = await Promise.allSettled([
        api.get("/profile"),
        api.get("/budgets"),
        api.get("/transactions"),
      ]);

      /* =====================================================
         PROFILE
      ===================================================== */

      let profile = null;

      if (
        profileResponse.status === "fulfilled"
      ) {
        const payload =
          profileResponse.value?.data;

        profile =
          payload?.profile ||
          payload?.data?.profile ||
          payload?.data ||
          payload ||
          null;

        setProfileData(profile);
      } else {
        setProfileData(null);
      }

      /* =====================================================
         BUDGETS
      ===================================================== */

      let backendBudgets = [];

      if (
        budgetResponse.status === "fulfilled"
      ) {
        backendBudgets =
          extractArray(
            budgetResponse.value
          );
      }

      /* =====================================================
         TRANSACTIONS
      ===================================================== */

      let transactionList = [];

      if (
        transactionResponse.status === "fulfilled"
      ) {
        transactionList =
          extractArray(
            transactionResponse.value
          );
      }

      if (!Array.isArray(transactionList)) {
        transactionList = [];
      }

      setTransactions(transactionList);

      /* =====================================================
         CURRENT MONTH EXPENSE TRANSACTIONS

         IMPORTANT:
         We calculate spending here instead of trusting
         budget.spent from the backend.
      ===================================================== */

      const currentMonthExpenses =
        transactionList.filter(
          (transaction) =>
            isExpenseTransaction(
              transaction
            ) &&
            isCurrentMonthTransaction(
              transaction,
              currentMonth,
              currentYear
            )
        );

      /* =====================================================
         CALCULATE SPENDING BY CATEGORY
      ===================================================== */

      const spendingByCategory = {};

      currentMonthExpenses.forEach(
        (transaction) => {
          const category =
            normalizeCategory(
              getTransactionCategory(
                transaction
              )
            );

          const amount =
            Math.abs(
              getTransactionAmount(
                transaction
              )
            );

          if (!spendingByCategory[category]) {
            spendingByCategory[category] = 0;
          }

          spendingByCategory[category] +=
            amount;
        }
      );

      /* =====================================================
         MAP BACKEND BUDGETS
      ===================================================== */

      const mappedBudgets =
        backendBudgets
          .filter((budget) => {
            const budgetMonth = Number(budget.month ?? currentMonth);
            const budgetYear = Number(budget.year ?? currentYear);
            return budgetMonth === currentMonth && budgetYear === currentYear;
          })
          .map(
          (budget) => {
            const category =
              budget.category ||
              budget.name ||
              "Other";

            const categoryStyle =
              getCategoryStyle(
                category
              );

            const limit = Number(
              budget.amount ??
                budget.limit ??
                0
            );

            const normalizedBudgetCategory =
              normalizeCategory(
                category
              );

            // Always calculate spending from filtered real expense
            // transactions. Do not fall back to a potentially stale
            // backend `spent` value that may include Profile Setup data.
            const spent = Number(
              spendingByCategory[normalizedBudgetCategory] || 0
            );

            const remaining =
              Math.max(
                limit - spent,
                0
              );

            const percentage =
              limit > 0
                ? (spent / limit) *
                  100
                : 0;

            return {
              id:
                budget._id ||
                budget.id,

              name: category,

              icon:
                categoryStyle.icon,

              colorClass:
                categoryStyle.color,

              limit,

              spent,

              remaining,

              percentage,

              month:
                Number(
                  budget.month ??
                    currentMonth
                ),

              year:
                Number(
                  budget.year ??
                    currentYear
                ),
            };
          }
        );

      setBudgets(mappedBudgets);

      /* =====================================================
         ERROR HANDLING
      ===================================================== */

      if (
        profileResponse.status ===
          "rejected" &&
        budgetResponse.status ===
          "rejected" &&
        transactionResponse.status ===
          "rejected"
      ) {
        throw new Error(
          "Unable to load your financial data."
        );
      }

      /*
        Do not show an error if one endpoint is unavailable.
        The other available data can still be displayed.
      */
    } catch (err) {
      console.error(
        "Budget financial data error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to connect to Finova backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancialData();
  }, []);

  /* =========================================================
     CLOSE MENU
  ========================================================= */

  useEffect(() => {
    const closeMenu = (event) => {
      if (
        !event.target.closest(
          ".finova-budget-menu-wrap"
        )
      ) {
        setMenuId(null);
      }
    };

    document.addEventListener(
      "click",
      closeMenu
    );

    return () => {
      document.removeEventListener(
        "click",
        closeMenu
      );
    };
  }, []);

  /* =========================================================
     PROFILE MONTHLY BUDGET

     This comes directly from Profile Setup.
  ========================================================= */

  const profileMonthlyBudget =
    useMemo(() => {
      return Number(
        profileData?.monthlyBudget ??
          profileData?.budget?.monthlyBudget ??
          0
      );
    }, [profileData]);

  /* =========================================================
     CURRENT MONTH EXPENSES

     Real spending from Transactions.
  ========================================================= */

  const currentMonthTransactions =
    useMemo(() => {
      return transactions.filter(
        (transaction) =>
          isExpenseTransaction(
            transaction
          ) &&
          isCurrentMonthTransaction(
            transaction,
            currentMonth,
            currentYear
          )
      );
    }, [
      transactions,
      currentMonth,
      currentYear,
    ]);

  /* =========================================================
     TOTAL REAL SPENDING
  ========================================================= */

  const totalTransactionSpent =
    useMemo(() => {
      return currentMonthTransactions.reduce(
        (sum, transaction) =>
          sum +
          Math.abs(
            getTransactionAmount(
              transaction
            )
          ),
        0
      );
    }, [currentMonthTransactions]);

  /* =========================================================
     TOTALS

     The Profile Setup monthly budget is the overall
     monthly spending limit. Category budgets are only
     allocations inside that overall limit.

     Therefore, creating a category budget must NOT change
     the overall monthly budget from Profile Setup.
  ========================================================= */

  const totals = useMemo(() => {
    const categoryBudgetTotal = budgets.reduce(
      (sum, item) => sum + Number(item.limit || 0),
      0
    );

    // Keep the Profile Setup monthly budget as the main budget.
    // If it is not set, fall back to the sum of category budgets.
    const totalBudget =
      profileMonthlyBudget > 0
        ? profileMonthlyBudget
        : categoryBudgetTotal;

    // Spending always comes from real transactions.
    const totalSpent = totalTransactionSpent;

    const remaining = Math.max(
      totalBudget - totalSpent,
      0
    );

    const used =
      totalBudget > 0
        ? Math.min((totalSpent / totalBudget) * 100, 100)
        : 0;

    return {
      totalBudget,
      totalSpent,
      remaining,
      used,
      categoryBudgetTotal,
    };
  }, [
    budgets,
    profileMonthlyBudget,
    totalTransactionSpent,
  ]);

  /* =========================================================
     HIGHEST SPENDING CATEGORY
  ========================================================= */

  const highestBudget = useMemo(() => {
    if (!budgets.length) {
      return null;
    }

    return [...budgets].sort(
      (a, b) => {
        const aPercent =
          a.limit > 0
            ? a.spent / a.limit
            : 0;

        const bPercent =
          b.limit > 0
            ? b.spent / b.limit
            : 0;

        return (
          bPercent - aPercent
        );
      }
    )[0];
  }, [budgets]);

  /* =========================================================
     ADD BUDGET
  ========================================================= */

  const openAddModal = () => {
    setEditingBudget(null);
    setMenuId(null);
    setError("");
    setShowModal(true);
  };

  /* =========================================================
     EDIT BUDGET
  ========================================================= */

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setMenuId(null);
    setError("");
    setShowModal(true);
  };

  /* =========================================================
     CLOSE MODAL
  ========================================================= */

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingBudget(null);
  };

  /* =========================================================
     DELETE BUDGET
  ========================================================= */

  const requestDeleteBudget = (budget) => {
    setMenuId(null);
    setError("");
    setDeletingBudget(budget);
  };

  const cancelDeleteBudget = () => {
    if (deleting) return;
    setDeletingBudget(null);
  };

  const confirmDeleteBudget = async () => {
    if (!deletingBudget?.id) return;

    try {
      setDeleting(true);
      setError("");

      const response = await api.delete(
        `/budgets/${deletingBudget.id}`
      );

      if (response?.data?.success === false) {
        throw new Error(
          response?.data?.message ||
            "Failed to delete budget."
        );
      }

      setDeletingBudget(null);
      await fetchFinancialData();
    } catch (err) {
      console.error("Delete budget error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to delete budget."
      );
    } finally {
      setDeleting(false);
    }
  };

  /* =========================================================
     SAVE BUDGET
  ========================================================= */

  const saveBudget = async ({
    name,
    limit,
  }) => {
    try {
      setSaving(true);
      setError("");

      const payload = {
        category: name,
        amount: Number(limit),
        month: currentMonth,
        year: currentYear,
      };

      if (editingBudget?.id) {
        const response =
          await api.put(
            `/budgets/${editingBudget.id}`,
            payload
          );

        if (
          response?.data?.success ===
          false
        ) {
          throw new Error(
            response?.data?.message ||
              "Failed to update budget."
          );
        }
      } else {
        const response =
          await api.post(
            "/budgets",
            payload
          );

        if (
          response?.data?.success ===
          false
        ) {
          throw new Error(
            response?.data?.message ||
              "Failed to create budget."
          );
        }
      }

      await fetchFinancialData();

      setShowModal(false);
      setEditingBudget(null);
    } catch (err) {
      console.error(
        "Save budget error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save budget."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     RING
  ========================================================= */

  const ringRadius = 62;

  const ringLength =
    2 * Math.PI * ringRadius;

  const ringOffset =
    ringLength *
    (1 - totals.used / 100);

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div
      className={`finova-budget-page ${
        isDark ? "dark" : "light"
      }`}
    >
      <style>
        {styles}
      </style>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="budget-header">
        <div>
          <div className="budget-kicker">
            FINANCIAL PLANNING
          </div>

          <h1>Budget</h1>

          <p>
            Plan your spending and stay in
            control of your money.
          </p>
        </div>

        <button
          className="budget-add-btn"
          onClick={openAddModal}
        >
          <Plus size={16} />
          Add Budget
        </button>
      </div>

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div className="budget-error">
          <AlertCircle size={15} />

          <span>
            {error}
          </span>

          <button
            onClick={() =>
              setError("")
            }
            aria-label="Close error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* =====================================================
          SUMMARY
      ===================================================== */}

      <section className="budget-summary-grid">
        <div className="summary-card summary-main">
          <div className="summary-top">
            <div>
              <span className="summary-label">
                Total Budget
              </span>

              <strong>
                {money(
                  totals.totalBudget
                )}
              </strong>

              <small>
                {budgets.length > 0
                  ? `${budgets.length} ${
                      budgets.length ===
                      1
                        ? "category"
                        : "categories"
                    } planned`
                  : profileMonthlyBudget >
                    0
                  ? "From Profile Setup"
                  : "No monthly budget set"}
              </small>
            </div>

            <div className="summary-icon blue">
              <WalletCards size={19} />
            </div>
          </div>

          <div className="summary-line">
            <span>
              Monthly plan
            </span>

            <span>
              {
                MONTHS[
                  currentMonth - 1
                ]
              }{" "}
              {currentYear}
            </span>
          </div>
        </div>

        <div className="summary-card summary-spent">
          <div className="summary-top">
            <div>
              <span className="summary-label">
                Total Spent
              </span>

              <strong>
                {money(
                  totals.totalSpent
                )}
              </strong>

              <small>
                {Math.round(
                  totals.used
                )}
                % of budget used
              </small>
            </div>

            <div className="summary-icon green">
              <TrendingDown size={19} />
            </div>
          </div>
        </div>

        <div className="summary-card summary-remaining">
          <div className="summary-top">
            <div>
              <span className="summary-label">
                Remaining
              </span>

              <strong>
                {money(
                  totals.remaining
                )}
              </strong>

              <small>
                {Math.max(
                  100 -
                    Math.round(
                      totals.used
                    ),
                  0
                )}
                % available
              </small>
            </div>

            <div className="summary-icon purple">
              <TrendingUp size={19} />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          OVERVIEW + AI
      ===================================================== */}

      <section className="budget-feature-grid">
        <div className="budget-overview-card">
          <div className="feature-header">
            <div className="feature-title">
              <div className="feature-icon blue">
                <WalletCards size={17} />
              </div>

              <div>
                <h2>
                  Monthly Budget
                </h2>

                <p>
                  Overall spending progress
                </p>
              </div>
            </div>

            <span className="month-pill">
              {
                MONTHS[
                  currentMonth - 1
                ]
              }{" "}
              {currentYear}

              <ChevronDown size={13} />
            </span>
          </div>

          <div className="ring-area">
            <svg
              className="budget-ring"
              viewBox="0 0 160 160"
            >
              <circle
                className="ring-bg"
                cx="80"
                cy="80"
                r={ringRadius}
              />

              <circle
                className="ring-progress"
                cx="80"
                cy="80"
                r={ringRadius}
                strokeDasharray={
                  ringLength
                }
                strokeDashoffset={
                  ringOffset
                }
              />
            </svg>

            <div className="ring-center">
              <strong>
                {Math.round(
                  totals.used
                )}
                %
              </strong>

              <span>
                used
              </span>
            </div>
          </div>

          <div className="overview-metrics">
            <div>
              <span>
                Total budget
              </span>

              <strong>
                {money(
                  totals.totalBudget
                )}
              </strong>
            </div>

            <div>
              <span>
                Spent
              </span>

              <strong>
                {money(
                  totals.totalSpent
                )}
              </strong>
            </div>

            <div className="remaining-metric">
              <span>
                Remaining
              </span>

              <strong>
                {money(
                  totals.remaining
                )}
              </strong>
            </div>
          </div>
        </div>

        {/* ===================================================
            AI CARD
        =================================================== */}

        <div className="ai-card">
          <div className="ai-glow glow-one" />
          <div className="ai-glow glow-two" />

          <div className="feature-header ai-header">
            <div className="feature-title">
              <div className="feature-icon purple">
                <Sparkles size={17} />
              </div>

              <div>
                <h2>
                  Finova AI Insight
                </h2>

                <p>
                  Personalized spending
                  analysis
                </p>
              </div>
            </div>

            <span className="ai-badge">
              <Sparkles size={10} />
              AI POWERED
            </span>
          </div>

          <div className="ai-content">
            {highestBudget ? (
              <>
                <h2>
                  Your{" "}
                  <span>
                    {highestBudget.name}
                  </span>{" "}
                  spending is the highest
                  among your budget categories.
                </h2>

                <p>
                  You have used{" "}
                  {highestBudget.limit >
                  0
                    ? Math.round(
                        (highestBudget.spent /
                          highestBudget.limit) *
                          100
                      )
                    : 0}
                  % of this category's
                  budget. Reducing this
                  spending slightly could
                  help you finish the month
                  with more savings.
                </p>
              </>
            ) : totals.totalSpent > 0 ? (
              <>
                <h2>
                  Your spending data is
                  connected.
                </h2>

                <p>
                  Finova is using your real
                  transaction activity to
                  calculate your monthly
                  spending.
                </p>
              </>
            ) : (
              <>
                <h2>
                  Your budget is ready.
                </h2>

                <p>
                  Add transactions to start
                  tracking your actual monthly
                  spending with Finova.
                </p>
              </>
            )}

            <div className="ai-actions">
              <button
                className="primary-small"
                onClick={openAddModal}
              >
                Adjust Budget
              </button>

              <button
                className="secondary-small"
                onClick={() =>
                  alert(
                    "AI recommendations will be connected to the Finova AI module next."
                  )
                }
              >
                View Recommendation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          CATEGORY BUDGETS
      ===================================================== */}

      <section className="category-section">
        <div className="section-heading">
          <div>
            <h2>
              Category Budgets
            </h2>

            <p>
              Track each spending category
              using your real transactions.
            </p>
          </div>

          <div className="month-pill section-month">
            {
              MONTHS[
                currentMonth - 1
              ]
            }{" "}
            {currentYear}

            <ChevronDown size={13} />
          </div>
        </div>

        <div className="budget-grid">
          {loading ? (
            <div className="state-card">
              <div className="spinner" />

              Loading your financial data...
            </div>
          ) : budgets.length === 0 ? (
            <div className="state-card empty-state">
              <div className="empty-icon">
                <WalletCards size={24} />
              </div>

              <h3>
                No category budgets created
              </h3>

              <p>
                Your Profile Setup monthly
                budget is{" "}
                {profileMonthlyBudget >
                0
                  ? money(
                      profileMonthlyBudget
                    )
                  : "not set yet"}
                . Add category budgets to
                track individual spending
                limits.
              </p>

              <button
                className="budget-add-btn"
                onClick={openAddModal}
              >
                <Plus size={15} />
                Add Category Budget
              </button>
            </div>
          ) : (
            budgets.map((budget) => {
              const Icon =
                budget.icon;

              const percent =
                budget.limit > 0
                  ? Math.round(
                      (budget.spent /
                        budget.limit) *
                        100
                    )
                  : 0;

              const status =
                percent >= 100
                  ? "danger"
                  : percent >= 80
                  ? "warning"
                  : "safe";

              const remaining =
                Math.max(
                  budget.limit -
                    budget.spent,
                  0
                );

              return (
                <div
                  className="budget-card"
                  key={budget.id}
                >
                  <div className="budget-card-top">
                    <div className="category-title">
                      <div
                        className={`category-icon ${budget.colorClass}`}
                      >
                        <Icon size={17} />
                      </div>

                      <div>
                        <strong>
                          {budget.name}
                        </strong>

                        <span>
                          Monthly limit
                        </span>
                      </div>
                    </div>

                    <div className="finova-budget-menu-wrap">
                      <button
                        className="more-btn"
                        onClick={(e) => {
                          e.stopPropagation();

                          setMenuId(
                            menuId ===
                              budget.id
                              ? null
                              : budget.id
                          );
                        }}
                        aria-label="Budget options"
                      >
                        <MoreHorizontal
                          size={17}
                        />
                      </button>

                      {menuId ===
                        budget.id && (
                        <div
                          className="budget-menu"
                          onClick={(e) =>
                            e.stopPropagation()
                          }
                        >
                          <button
                            onClick={() =>
                              openEditModal(
                                budget
                              )
                            }
                          >
                            <Pencil
                              size={13}
                            />

                            Edit Budget
                          </button>

                          <button
                            className="delete"
                            onClick={() =>
                              requestDeleteBudget(
                                budget
                              )
                            }
                          >
                            <Trash2
                              size={13}
                            />

                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="amount-row">
                    <div>
                      <strong>
                        {money(
                          budget.spent
                        )}
                      </strong>

                      <span>
                        spent this month
                      </span>
                    </div>

                    <div className="limit-text">
                      of{" "}
                      <strong>
                        {money(
                          budget.limit
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${status}`}
                      style={{
                        width: `${Math.min(
                          percent,
                          100
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="card-footer">
                    <span
                      className={`percent ${status}`}
                    >
                      {percent}% used
                    </span>

                    <span
                      className={`status ${status}`}
                    >
                      {status ===
                      "danger" ? (
                        <>
                          <AlertCircle
                            size={11}
                          />

                          Over budget
                        </>
                      ) : status ===
                        "warning" ? (
                        <>
                          <TrendingUp
                            size={11}
                          />

                          Near limit
                        </>
                      ) : (
                        <>
                          <TrendingDown
                            size={11}
                          />

                          {money(
                            remaining
                          )}{" "}
                          left
                        </>
                      )}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* =====================================================
          MODAL
      ===================================================== */}

      {showModal && (
        <BudgetModal
          budget={editingBudget}
          month={currentMonth}
          year={currentYear}
          saving={saving}
          onClose={closeModal}
          onSave={saveBudget}
        />
      )}

      {deletingBudget && (
        <DeleteBudgetModal
          budget={deletingBudget}
          deleting={deleting}
          onCancel={cancelDeleteBudget}
          onConfirm={confirmDeleteBudget}
        />
      )}
    </div>
  );
}

/* ===========================================================
   DELETE BUDGET MODAL
=========================================================== */

function DeleteBudgetModal({
  budget,
  deleting,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      className="budget-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) {
          onCancel();
        }
      }}
    >
      <div
        className="budget-modal delete-budget-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-budget-title"
      >
        <div className="delete-budget-content">
          <div className="delete-budget-icon">
            <Trash2 size={21} />
          </div>

          <h3 id="delete-budget-title">Delete this budget?</h3>

          <p>
            This will permanently remove the category budget.
            Your transactions will not be deleted.
          </p>

          <div className="delete-budget-summary">
            <span>{budget?.name || "Budget"}</span>
            <strong>{money(budget?.limit)}</strong>
          </div>

          <div className="delete-budget-actions">
            <button
              type="button"
              className="delete-budget-cancel"
              onClick={onCancel}
              disabled={deleting}
            >
              Cancel
            </button>

            <button
              type="button"
              className="delete-budget-confirm"
              onClick={onConfirm}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Budget"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===========================================================
   BUDGET MODAL
=========================================================== */

function BudgetModal({
  budget,
  month,
  year,
  saving,
  onClose,
  onSave,
}) {
  const [name, setName] =
    useState(
      budget?.name || ""
    );

  const [limit, setLimit] =
    useState(
      budget?.limit
        ? String(budget.limit)
        : ""
    );

  const [color, setColor] =
    useState(
      budget?.colorClass ||
        "blue"
    );

  const [formError, setFormError] =
    useState("");

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    if (!name.trim()) {
      setFormError(
        "Please enter a budget category name."
      );

      return;
    }

    if (
      !limit ||
      Number(limit) <= 0
    ) {
      setFormError(
        "Please enter a valid monthly limit."
      );

      return;
    }

    setFormError("");

    await onSave({
      name: name.trim(),
      limit: Number(limit),
      color,
    });
  };

  return (
    <div
      className="budget-modal-overlay"
      onMouseDown={(e) => {
        if (
          e.target ===
            e.currentTarget &&
          !saving
        ) {
          onClose();
        }
      }}
    >
      <div
        className="budget-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-modal-title"
      >
        <div className="modal-header">
          <div>
            <span className="modal-kicker">
              FINOVA BUDGET
            </span>

            <h2 id="budget-modal-title">
              {budget
                ? "Edit Budget"
                : "Create New Budget"}
            </h2>

            <p>
              Set a monthly spending limit
              for a category.
            </p>
          </div>

          <button
            className="modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
        >
          <div className="modal-body">
            <div className="form-group full">
              <label>
                Category Name
              </label>

              <input
                className="form-input"
                type="text"
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
                placeholder="e.g. Food & Dining"
                autoFocus
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>
                  Monthly Limit
                </label>

                <div className="currency-input">
                  <span>₹</span>

                  <input
                    className="form-input with-currency"
                    type="number"
                    min="1"
                    value={limit}
                    onChange={(e) =>
                      setLimit(
                        e.target.value
                      )
                    }
                    placeholder="10,000"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  Budget Month
                </label>

                <input
                  className="form-input"
                  value={`${
                    MONTHS[
                      month - 1
                    ]
                  } ${year}`}
                  readOnly
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                Category Color
              </label>

              <div className="color-picker">
                {COLORS.map(
                  (item) => (
                    <button
                      type="button"
                      key={item}
                      className={`color-dot ${item} ${
                        color === item
                          ? "selected"
                          : ""
                      }`}
                      onClick={() =>
                        setColor(
                          item
                        )
                      }
                      aria-label={`Select ${item} color`}
                    >
                      {color ===
                        item && (
                        <Check
                          size={13}
                        />
                      )}
                    </button>
                  )
                )}
              </div>
            </div>

            {formError && (
              <div className="form-error">
                <AlertCircle
                  size={14}
                />

                {formError}
              </div>
            )}

            <div className="budget-preview">
              <div className="preview-icon-wrap">
                <WalletCards
                  size={17}
                />
              </div>

              <div>
                <strong>
                  {name.trim() ||
                    "Your category"}
                </strong>

                <span>
                  {limit
                    ? money(limit)
                    : "₹0"}{" "}
                  monthly limit
                </span>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-btn"
              disabled={saving}
            >
              <Check size={14} />

              {saving
                ? "Saving..."
                : budget
                ? "Save Changes"
                : "Create Budget"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Budget;