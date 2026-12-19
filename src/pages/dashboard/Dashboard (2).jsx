import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Eye,
  EyeOff,
  Lightbulb,
  PiggyBank,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
  RefreshCw,
  CircleDollarSign,
  CreditCard,
  Home,
  Car,
  Coffee,
  Gift,
  HeartPulse,
  GraduationCap,
  MoreHorizontal,
} from "lucide-react";

import api from "../../api/axios";
import AIInsightCard from "../../components/dashboard/AIInsightCard";

const Dashboard = () => {
  const [showBalance, setShowBalance] = useState(true);
  const [period, setPeriod] = useState("This Month");
  const [theme, setTheme] = useState("light");

  // ============================================================
  // BACKEND INTEGRATION
  // ============================================================

  const [dashboardData, setDashboardData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [spending, setSpending] = useState([]);

  const [currentUser, setCurrentUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ============================================================
  // DARK / LIGHT MODE DETECTION
  // ============================================================

  useEffect(() => {
    // Read the active theme from the same places used by the app shell.
    // Explicit root/body attributes and classes take priority over storage,
    // so an old localStorage value cannot override an active Light Mode.
    const detectTheme = () => {
      const html = document.documentElement;
      const body = document.body;

      const normalizeTheme = (value) => {
        const normalized = String(value || "").trim().toLowerCase();

        if (["dark", "dark-mode"].includes(normalized)) return "dark";
        if (["light", "light-mode"].includes(normalized)) return "light";

        return null;
      };

      const attributeTheme =
        normalizeTheme(html.getAttribute("data-theme")) ||
        normalizeTheme(body.getAttribute("data-theme")) ||
        normalizeTheme(html.getAttribute("data-mode")) ||
        normalizeTheme(body.getAttribute("data-mode"));

      const classTheme =
        html.classList.contains("dark") ||
        body.classList.contains("dark") ||
        html.classList.contains("dark-mode") ||
        body.classList.contains("dark-mode")
          ? "dark"
          : html.classList.contains("light") ||
              body.classList.contains("light") ||
              html.classList.contains("light-mode") ||
              body.classList.contains("light-mode")
            ? "light"
            : null;

      const storedTheme =
        normalizeTheme(localStorage.getItem("finova-theme")) ||
        normalizeTheme(localStorage.getItem("theme"));

      const nextTheme = attributeTheme || classTheme || storedTheme || "light";

      setTheme((currentTheme) =>
        currentTheme === nextTheme ? currentTheme : nextTheme
      );
    };

    detectTheme();

    const observer = new MutationObserver(detectTheme);
    const observerOptions = {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-mode"],
    };

    observer.observe(document.documentElement, observerOptions);
    observer.observe(document.body, observerOptions);

    // The storage event covers changes made in another tab. The short
    // interval also catches same-tab theme setters that only update storage.
    window.addEventListener("storage", detectTheme);
    const interval = window.setInterval(detectTheme, 300);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", detectTheme);
      window.clearInterval(interval);
    };
  }, []);

  // ============================================================
  // BACKEND INTEGRATION
  // LOAD CURRENT USER + DASHBOARD + TRANSACTIONS
  // ============================================================

  useEffect(() => {
    loadDashboard();
  }, [period]);

  const loadDashboard = async () => {
    try {
      setError("");

      if (!loading) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const results = await Promise.allSettled([
        api.get("/dashboard"),
        api.get("/transactions"),
        api.get("/auth/me"),
      ]);

      const dashboardResponse = results[0];
      const transactionResponse = results[1];
      const userResponse = results[2];

      // ========================================================
      // CURRENT USER
      // ========================================================

      if (userResponse.status === "fulfilled") {
        const userPayload = userResponse.value?.data;

        const user =
          userPayload?.user ||
          userPayload?.data?.user ||
          userPayload?.data ||
          userPayload;

        setCurrentUser(user || null);
      }

      // ========================================================
      // DASHBOARD DATA
      // ========================================================

      let dashboard = null;

      if (dashboardResponse.status === "fulfilled") {
        const payload = dashboardResponse.value?.data;

        dashboard =
          payload?.data ||
          payload?.dashboard ||
          payload ||
          null;

        setDashboardData(dashboard);
      }

      // ========================================================
      // TRANSACTIONS
      // ========================================================

      let transactionData = [];

      if (transactionResponse.status === "fulfilled") {
        const payload = transactionResponse.value?.data;

        transactionData =
          payload?.transactions ||
          payload?.data?.transactions ||
          payload?.data ||
          (Array.isArray(payload) ? payload : []) ||
          [];
      }

      // ========================================================
      // DASHBOARD TRANSACTIONS CAN ALSO BE USED
      // ========================================================

      if (
        !transactionData.length &&
        dashboard
      ) {
        transactionData =
          dashboard.transactions ||
          dashboard.recentTransactions ||
          dashboard.data?.transactions ||
          dashboard.data?.recentTransactions ||
          [];
      }

      if (!Array.isArray(transactionData)) {
        transactionData = [];
      }

      // ========================================================
      // SORT LATEST FIRST
      // ========================================================

      transactionData = [...transactionData].sort((a, b) => {
        const dateA =
          new Date(
            a.date ||
              a.createdAt ||
              a.transactionDate ||
              0
          ).getTime();

        const dateB =
          new Date(
            b.date ||
              b.createdAt ||
              b.transactionDate ||
              0
          ).getTime();

        return dateB - dateA;
      });

      setTransactions(transactionData.slice(0, 6));

      // ========================================================
      // SPENDING DATA
      // ========================================================

      let spendingData = [];

      if (dashboard) {
        spendingData =
          dashboard.spendingByCategory ||
          dashboard.spending ||
          dashboard.spendingBreakdown ||
          dashboard.categoryBreakdown ||
          dashboard.expensesByCategory ||
          dashboard.data?.spendingByCategory ||
          dashboard.data?.spending ||
          dashboard.data?.spendingBreakdown ||
          dashboard.data?.categoryBreakdown ||
          [];
      }

      // ========================================================
      // IF BACKEND DOES NOT RETURN SPENDING BREAKDOWN,
      // CALCULATE IT FROM REAL TRANSACTIONS
      // ========================================================

      if (
        (!Array.isArray(spendingData) ||
          spendingData.length === 0) &&
        transactionData.length > 0
      ) {
        spendingData =
          calculateSpendingFromTransactions(
            transactionData
          );
      }

      if (!Array.isArray(spendingData)) {
        spendingData = [];
      }

      setSpending(
        normalizeSpendingData(spendingData)
      );

      // ========================================================
      // ERROR HANDLING
      // ========================================================

      const dashboardFailed =
        dashboardResponse.status === "rejected";

      const transactionFailed =
        transactionResponse.status === "rejected";

      if (
        dashboardFailed &&
        transactionFailed
      ) {
        setError(
          "Unable to load dashboard data. Please make sure the Finova backend is running."
        );
      }
    } catch (err) {
      console.error(
        "Dashboard loading error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ============================================================
  // BACKEND INTEGRATION
  // REFRESH
  // ============================================================

  const handleRefresh = () => {
    loadDashboard();
  };

  // ============================================================
  // HELPER - GET NUMBER
  // ============================================================

  const getNumber = (...values) => {
    for (const value of values) {
      if (
        value !== undefined &&
        value !== null &&
        value !== "" &&
        !Number.isNaN(Number(value))
      ) {
        return Number(value);
      }
    }

    return 0;
  };

  // ============================================================
  // DASHBOARD VALUES
  // ============================================================

  const balance = getNumber(
    dashboardData?.balance,
    dashboardData?.totalBalance,
    dashboardData?.currentBalance,
    dashboardData?.data?.balance,
    dashboardData?.data?.totalBalance,
    dashboardData?.summary?.balance,
    dashboardData?.summary?.totalBalance
  );

  const income = getNumber(
    dashboardData?.income,
    dashboardData?.totalIncome,
    dashboardData?.monthlyIncome,
    dashboardData?.data?.income,
    dashboardData?.data?.totalIncome,
    dashboardData?.summary?.income,
    dashboardData?.summary?.totalIncome
  );

  const expenses = getNumber(
    dashboardData?.expenses,
    dashboardData?.totalExpenses,
    dashboardData?.monthlyExpenses,
    dashboardData?.data?.expenses,
    dashboardData?.data?.totalExpenses,
    dashboardData?.summary?.expenses,
    dashboardData?.summary?.totalExpenses
  );

  const savings = getNumber(
    dashboardData?.savings,
    dashboardData?.totalSavings,
    dashboardData?.data?.savings,
    dashboardData?.data?.totalSavings,
    dashboardData?.summary?.savings,
    dashboardData?.summary?.totalSavings
  );

  // ============================================================
  // FALLBACK CALCULATION FROM REAL TRANSACTIONS
  // ============================================================

  const calculatedFinancials = useMemo(() => {
    let calculatedIncome = 0;
    let calculatedExpenses = 0;

    transactions.forEach((transaction) => {
      const amount = Math.abs(
        getNumber(
          transaction.amount,
          transaction.value,
          transaction.total
        )
      );

      const type =
        String(
          transaction.type ||
            transaction.transactionType ||
            transaction.kind ||
            ""
        ).toLowerCase();

      if (
        type === "income" ||
        type === "credit" ||
        type === "deposit"
      ) {
        calculatedIncome += amount;
      } else {
        calculatedExpenses += amount;
      }
    });

    return {
      income: calculatedIncome,
      expenses: calculatedExpenses,
      savings:
        calculatedIncome - calculatedExpenses,
    };
  }, [transactions]);

  const finalIncome =
    income > 0
      ? income
      : calculatedFinancials.income;

  const finalExpenses =
    expenses > 0
      ? expenses
      : calculatedFinancials.expenses;

  const finalSavings =
    dashboardData &&
    (
      dashboardData.savings !== undefined ||
      dashboardData.totalSavings !== undefined ||
      dashboardData.data?.savings !== undefined ||
      dashboardData.summary?.savings !== undefined
    )
      ? savings
      : calculatedFinancials.savings;

  // ============================================================
  // USER NAME
  // ============================================================

  const storedUserName = (() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem("finova_user") || "null"
      );

      return (
        stored?.name ||
        stored?.fullName ||
        stored?.username ||
        ""
      );
    } catch {
      return "";
    }
  })();

  const userName =
    currentUser?.name ||
    currentUser?.fullName ||
    currentUser?.username ||
    storedUserName ||
    "Samiksha";

  // ============================================================
  // CURRENCY
  // ============================================================

  const currency =
    currentUser?.currency ||
    dashboardData?.currency ||
    dashboardData?.data?.currency ||
    "INR";

  const formatCurrency = (
    amount,
    compact = false
  ) => {
    const value = Number(amount) || 0;

    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
        notation: compact
          ? "compact"
          : "standard",
      }).format(value);
    } catch {
      return `₹${Math.round(value).toLocaleString(
        "en-IN"
      )}`;
    }
  };

  // ============================================================
  // SPENDING CALCULATION
  // ============================================================

  const calculateSpendingFromTransactions = (
    transactionList
  ) => {
    const categoryTotals = {};

    let totalExpense = 0;

    transactionList.forEach((transaction) => {
      const type =
        String(
          transaction.type ||
            transaction.transactionType ||
            ""
        ).toLowerCase();

      if (
        type === "income" ||
        type === "credit" ||
        type === "deposit"
      ) {
        return;
      }

      const amount = Math.abs(
        getNumber(
          transaction.amount,
          transaction.value,
          transaction.total
        )
      );

      if (!amount) return;

      const category =
        transaction.category ||
        transaction.categoryName ||
        transaction.description ||
        "Other";

      categoryTotals[category] =
        (categoryTotals[category] || 0) +
        amount;

      totalExpense += amount;
    });

    if (!totalExpense) {
      return [];
    }

    const colors = [
      "#4f7cff",
      "#8b5cf6",
      "#ec4899",
      "#06b6d4",
      "#10b981",
      "#f59e0b",
      "#f43f5e",
    ];

    return Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(
        ([name, amount], index) => ({
          name,
          amount,
          value: Math.round(
            (amount / totalExpense) * 100
          ),
          color:
            colors[index % colors.length],
        })
      );
  };

  // ============================================================
  // NORMALIZE SPENDING DATA
  // ============================================================

  const normalizeSpendingData = (data) => {
    if (!Array.isArray(data)) {
      return [];
    }

    const colors = [
      "#4f7cff",
      "#8b5cf6",
      "#ec4899",
      "#06b6d4",
      "#10b981",
      "#f59e0b",
      "#f43f5e",
    ];

    const normalized = data.map((item, index) => {
      const name =
        item.name ||
        item.category ||
        item.categoryName ||
        "Other";

      const percentage = getNumber(
        item.percentage,
        item.percent,
        item.value
      );

      const amount = getNumber(
        item.amount,
        item.total,
        item.valueAmount
      );

      return {
        name,
        value: percentage,
        amount,
        color:
          item.color ||
          colors[index % colors.length],
      };
    });

    const amountTotal = normalized.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    return normalized
      .map((item) => ({
        ...item,
        value:
          item.value > 0
            ? item.value
            : amountTotal > 0
              ? Math.round(
                  (item.amount / amountTotal) * 100
                )
              : 0,
      }))
      .filter((item) => item.value > 0);
  };

  // ============================================================
  // DONUT GRADIENT
  // ============================================================

  const donutGradient = useMemo(() => {
    if (!spending.length) {
      return "conic-gradient(#273754 0deg 360deg)";
    }

    const totalPercent = spending.reduce(
      (sum, item) => sum + Number(item.value || 0),
      0
    );

    if (totalPercent <= 0) {
      return "conic-gradient(#273754 0deg 360deg)";
    }

    let current = 0;

    const parts = spending.map((item) => {
      const start = current;
      current += (Number(item.value || 0) / totalPercent) * 100;

      return `${item.color} ${start}% ${current}%`;
    });

    return `conic-gradient(${parts.join(", ")})`;
  }, [spending]);

  // ============================================================
  // SPENDING TOTAL
  // ============================================================

  const spendingTotal = useMemo(() => {
    const totalFromData = spending.reduce(
      (sum, item) =>
        sum + getNumber(item.amount),
      0
    );

    if (totalFromData > 0) {
      return totalFromData;
    }

    return finalExpenses;
  }, [spending, finalExpenses]);

  // ============================================================
  // TRANSACTION ICON
  // ============================================================

  const getTransactionIcon = (
    transaction
  ) => {
    const category =
      String(
        transaction?.category ||
          transaction?.categoryName ||
          transaction?.description ||
          ""
      ).toLowerCase();

    if (
      category.includes("food") ||
      category.includes("restaurant") ||
      category.includes("dining") ||
      category.includes("meal")
    ) {
      return Utensils;
    }

    if (
      category.includes("shopping") ||
      category.includes("shop")
    ) {
      return ShoppingBag;
    }

    if (
      category.includes("transport") ||
      category.includes("travel") ||
      category.includes("uber") ||
      category.includes("ola")
    ) {
      return Car;
    }

    if (
      category.includes("home") ||
      category.includes("rent")
    ) {
      return Home;
    }

    if (
      category.includes("coffee") ||
      category.includes("cafe")
    ) {
      return Coffee;
    }

    if (
      category.includes("health") ||
      category.includes("medical")
    ) {
      return HeartPulse;
    }

    if (
      category.includes("education") ||
      category.includes("college") ||
      category.includes("course")
    ) {
      return GraduationCap;
    }

    if (
      category.includes("gift")
    ) {
      return Gift;
    }

    if (
      category.includes("salary") ||
      category.includes("income")
    ) {
      return CircleDollarSign;
    }

    if (
      category.includes("subscription") ||
      category.includes("card")
    ) {
      return CreditCard;
    }

    if (
      category.includes("utility") ||
      category.includes("electric")
    ) {
      return Zap;
    }

    return MoreHorizontal;
  };

  // ============================================================
  // TRANSACTION COLOR
  // ============================================================

  const getTransactionColor = (
    transaction
  ) => {
    const category =
      String(
        transaction?.category ||
          transaction?.categoryName ||
          transaction?.description ||
          ""
      ).toLowerCase();

    if (
      category.includes("food") ||
      category.includes("restaurant") ||
      category.includes("dining")
    ) {
      return "orange";
    }

    if (
      category.includes("shopping") ||
      category.includes("shop")
    ) {
      return "purple";
    }

    if (
      category.includes("transport") ||
      category.includes("travel")
    ) {
      return "blue";
    }

    if (
      category.includes("salary") ||
      category.includes("income")
    ) {
      return "green";
    }

    return "red";
  };

  // ============================================================
  // TRANSACTION NAME
  // ============================================================

  const getTransactionName = (
    transaction
  ) => {
    return (
      transaction?.description ||
      transaction?.title ||
      transaction?.name ||
      transaction?.merchant ||
      transaction?.category ||
      "Transaction"
    );
  };

  // ============================================================
  // TRANSACTION DATE
  // ============================================================

  const getTransactionDate = (
    transaction
  ) => {
    const date =
      transaction?.date ||
      transaction?.transactionDate ||
      transaction?.createdAt;

    if (!date) {
      return "Date unavailable";
    }

    try {
      return new Date(date).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      );
    } catch {
      return "Date unavailable";
    }
  };

  // ============================================================
  // TRANSACTION TYPE
  // ============================================================

  const getTransactionType = (
    transaction
  ) => {
    const type =
      String(
        transaction?.type ||
          transaction?.transactionType ||
          transaction?.kind ||
          ""
      ).toLowerCase();

    if (
      type === "income" ||
      type === "credit" ||
      type === "deposit"
    ) {
      return "income";
    }

    return "expense";
  };

  // ============================================================
  // TRANSACTION AMOUNT
  // ============================================================

  const getTransactionAmount = (
    transaction
  ) => {
    const amount = Math.abs(
      getNumber(
        transaction?.amount,
        transaction?.value,
        transaction?.total
      )
    );

    const type =
      getTransactionType(transaction);

    return `${type === "income" ? "+" : "-"}${formatCurrency(
      amount
    )}`;
  };

  // ============================================================
  // DATE
  // ============================================================

  const currentDate = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  // ============================================================
  // BOY ILLUSTRATION - DARK MODE
  // ============================================================

  const BoyIllustration = () => (
    <svg
      className="ai-character-svg"
      viewBox="0 0 300 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="220"
        cy="75"
        r="70"
        fill="rgba(99,102,241,0.15)"
      />

      <circle
        cx="260"
        cy="110"
        r="35"
        fill="rgba(59,130,246,0.12)"
      />

      <circle
        cx="240"
        cy="65"
        r="10"
        fill="rgba(34,211,238,0.18)"
      />

      <path
        d="M25 260L85 195L118 225L165 160L245 260H25Z"
        fill="#243A65"
      />

      <path
        d="M82 197L95 212L111 198L118 225L85 205L82 197Z"
        fill="#8DA9D8"
      />

      <path
        d="M165 160L182 187L194 177L245 260H165L143 224L165 160Z"
        fill="#344F80"
      />

      <path
        d="M95 264C96 218 115 190 150 190C186 190 207 218 210 264H95Z"
        fill="#172B4D"
      />

      <path
        d="M110 264C113 222 126 205 151 205C177 205 192 224 196 264H110Z"
        fill="#0F172A"
      />

      <path
        d="M151 210L135 264H171L151 210Z"
        fill="#3B82F6"
      />

      <path
        d="M137 181V204C137 211 143 216 151 216C159 216 166 211 166 204V181H137Z"
        fill="#C98D68"
      />

      <ellipse
        cx="151"
        cy="142"
        rx="42"
        ry="49"
        fill="#D99B73"
      />

      <ellipse
        cx="109"
        cy="148"
        rx="8"
        ry="13"
        fill="#C98D68"
      />

      <ellipse
        cx="193"
        cy="148"
        rx="8"
        ry="13"
        fill="#C98D68"
      />

      <path
        d="M112 136C110 101 129 80 157 82C185 84 199 104 193 137C187 125 181 116 171 110C160 125 141 130 120 126L112 136Z"
        fill="#101827"
      />

      <path
        d="M119 105C131 89 153 86 170 94"
        stroke="#27364B"
        strokeWidth="9"
        strokeLinecap="round"
      />

      <ellipse
        cx="135"
        cy="145"
        rx="4"
        ry="5"
        fill="#172033"
      />

      <ellipse
        cx="168"
        cy="145"
        rx="4"
        ry="5"
        fill="#172033"
      />

      <path
        d="M127 133C133 130 139 130 144 133"
        stroke="#27303F"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M161 133C167 130 173 130 178 133"
        stroke="#27303F"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M151 147L148 160L155 160"
        stroke="#A9684D"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M143 170C148 174 155 174 160 170"
        stroke="#8B4B42"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <rect
        x="78"
        y="224"
        width="52"
        height="32"
        rx="4"
        fill="#334A72"
      />

      <rect
        x="84"
        y="229"
        width="40"
        height="22"
        rx="2"
        fill="#0B1220"
      />

      <path
        d="M70 258H138L132 264H76L70 258Z"
        fill="#54709E"
      />

      <path
        d="M224 44L228 56L240 60L228 64L224 76L220 64L208 60L220 56L224 44Z"
        fill="#8B5CF6"
      />

      <circle
        cx="245"
        cy="35"
        r="4"
        fill="#22D3EE"
      />

      <circle
        cx="265"
        cy="75"
        r="3"
        fill="#60A5FA"
      />
    </svg>
  );

  // ============================================================
  // GIRL ILLUSTRATION - LIGHT MODE
  // ============================================================

  const GirlIllustration = () => (
    <svg
      className="ai-character-svg"
      viewBox="0 0 300 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="225"
        cy="70"
        r="70"
        fill="rgba(236,72,153,0.11)"
      />

      <circle
        cx="255"
        cy="115"
        r="38"
        fill="rgba(139,92,246,0.11)"
      />

      <circle
        cx="235"
        cy="45"
        r="9"
        fill="rgba(236,72,153,0.13)"
      />

      <path
        d="M54 265C62 224 73 204 87 185"
        stroke="#8B5CF6"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <path
        d="M75 217C61 207 54 195 57 181C70 188 78 198 75 217Z"
        fill="#A78BFA"
      />

      <path
        d="M66 233C50 228 41 216 43 202C57 205 66 216 66 233Z"
        fill="#C4B5FD"
      />

      <path
        d="M90 270C94 220 113 196 150 196C188 196 207 223 211 270H90Z"
        fill="#A855F7"
      />

      <path
        d="M111 270C116 229 127 208 150 208C174 208 189 231 194 270H111Z"
        fill="#EC4899"
      />

      <path
        d="M150 209L139 270H160L150 209Z"
        fill="#F472B6"
        opacity="0.55"
      />

      <path
        d="M137 181V206C137 214 143 219 151 219C159 219 166 214 166 206V181H137Z"
        fill="#DFA47F"
      />

      <ellipse
        cx="151"
        cy="142"
        rx="41"
        ry="49"
        fill="#E7AD88"
      />

      <ellipse
        cx="110"
        cy="149"
        rx="8"
        ry="13"
        fill="#D99B76"
      />

      <ellipse
        cx="192"
        cy="149"
        rx="8"
        ry="13"
        fill="#D99B76"
      />

      <path
        d="M109 149C96 110 111 75 150 72C190 70 207 103 193 154L181 173L174 125C162 137 143 142 121 135L109 149Z"
        fill="#372746"
      />

      <path
        d="M111 105C126 82 159 77 181 94"
        stroke="#543B59"
        strokeWidth="12"
        strokeLinecap="round"
      />

      <path
        d="M111 128C105 153 107 180 126 195"
        stroke="#372746"
        strokeWidth="18"
        strokeLinecap="round"
      />

      <path
        d="M191 128C198 153 194 178 178 195"
        stroke="#372746"
        strokeWidth="18"
        strokeLinecap="round"
      />

      <ellipse
        cx="136"
        cy="146"
        rx="4"
        ry="5"
        fill="#332438"
      />

      <ellipse
        cx="167"
        cy="146"
        rx="4"
        ry="5"
        fill="#332438"
      />

      <path
        d="M129 139L125 136"
        stroke="#332438"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path
        d="M174 139L178 136"
        stroke="#332438"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path
        d="M151 149L148 160L155 160"
        stroke="#B46F59"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M142 169C148 175 156 175 162 169"
        stroke="#A84E65"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <rect
        x="82"
        y="225"
        width="54"
        height="32"
        rx="4"
        fill="#8B5CF6"
      />

      <rect
        x="88"
        y="230"
        width="42"
        height="22"
        rx="2"
        fill="#F5F3FF"
      />

      <path
        d="M75 258H143L137 264H81L75 258Z"
        fill="#A78BFA"
      />

      <path
        d="M225 42L229 54L241 58L229 62L225 74L221 62L209 58L221 54L225 42Z"
        fill="#EC4899"
      />

      <path
        d="M246 91L249 99L257 102L249 105L246 113L243 105L235 102L243 99L246 91Z"
        fill="#8B5CF6"
      />

      <circle
        cx="52"
        cy="165"
        r="6"
        fill="#EC4899"
      />

      <circle
        cx="45"
        cy="161"
        r="6"
        fill="#F9A8D4"
      />

      <circle
        cx="59"
        cy="161"
        r="6"
        fill="#F9A8D4"
      />

      <circle
        cx="52"
        cy="153"
        r="6"
        fill="#F9A8D4"
      />

      <circle
        cx="52"
        cy="169"
        r="6"
        fill="#F9A8D4"
      />

      <circle
        cx="52"
        cy="161"
        r="4"
        fill="#F59E0B"
      />
    </svg>
  );

  // ============================================================
  // JSX
  // ============================================================

  return (
    <div
      className={`finova-dashboard ${
        theme === "dark"
          ? "dashboard-dark"
          : "dashboard-light"
      }`}
    >

      <style>{`

        /* ======================================================
           ROOT
        ====================================================== */

        .finova-dashboard {
          --bg: #f3f6ff;
          --surface: #ffffff;
          --surface-soft: #faf7ff;
          --border: #e3e7f5;

          --text: #111a33;
          --text-soft: #63718c;
          --text-muted: #95a1b7;

          --primary: #4f63f5;
          --primary-2: #8b5cf6;
          --primary-3: #06b6d4;

          --green: #10b981;
          --red: #f43f5e;
          --orange: #f59e0b;
          --pink: #ec4899;

          --shadow:
            0 12px 35px rgba(72, 83, 140, 0.08);
          --date-bg: linear-gradient(135deg, #ffffff, #f8f7ff);

          color-scheme: light;
          min-height: 100%;
          width: 100%;

          color: var(--text);

          background:
            radial-gradient(
              circle at 8% 0%,
              rgba(79, 99, 245, 0.10),
              transparent 27%
            ),
            radial-gradient(
              circle at 95% 4%,
              rgba(236, 72, 153, 0.09),
              transparent 25%
            ),
            radial-gradient(
              circle at 48% 100%,
              rgba(6, 182, 212, 0.055),
              transparent 30%
            ),
            var(--bg);

          transition:
            background 0.25s ease,
            color 0.25s ease;
        }

        .finova-dashboard.dashboard-dark {
          --bg: #061121;
          --surface: #0c1a2d;
          --surface-soft: #101f37;
          --border: #1b304c;

          --text: #f7f9ff;
          --text-soft: #91a5c4;
          --text-muted: #687d9c;

          --primary: #4f8cff;
          --primary-2: #9b6cff;
          --primary-3: #22d3ee;

          --green: #18d39a;
          --red: #ff6172;
          --orange: #ffb84d;
          --pink: #f472b6;

          --shadow:
            0 18px 50px rgba(0, 0, 0, 0.24);
          --date-bg: linear-gradient(135deg, #101f37, #0c1a2d);

          color-scheme: dark;
          background:
            radial-gradient(
              circle at 5% 0%,
              rgba(79, 99, 245, 0.16),
              transparent 30%
            ),
            radial-gradient(
              circle at 95% 0%,
              rgba(236, 72, 153, 0.14),
              transparent 30%
            ),
            radial-gradient(
              circle at 50% 100%,
              rgba(6, 182, 212, 0.08),
              transparent 32%
            ),
            var(--bg);
        }

        /* ======================================================
           DARK MODE
        ====================================================== */

        .dashboard-dark .summary-card {
          background:
            linear-gradient(
              145deg,
              #101f37,
              #0d1a2e
            );

          border-color:
            rgba(79,140,255,0.22);
        }

        .dashboard-dark
        .summary-grid
        .summary-card:nth-child(2) {
          background:
            radial-gradient(
              circle at 100% 0%,
              rgba(16,185,129,0.17),
              transparent 38%
            ),
            linear-gradient(
              145deg,
              #10283a,
              #0d1d2d
            );

          border-color:
            rgba(16,185,129,0.20);
        }

        .dashboard-dark
        .summary-grid
        .summary-card:nth-child(3) {
          background:
            radial-gradient(
              circle at 100% 0%,
              rgba(244,63,94,0.16),
              transparent 38%
            ),
            linear-gradient(
              145deg,
              #291a2a,
              #1e1828
            );

          border-color:
            rgba(244,63,94,0.20);
        }

        .dashboard-dark
        .summary-grid
        .summary-card:nth-child(4) {
          background:
            radial-gradient(
              circle at 100% 0%,
              rgba(79,124,255,0.18),
              transparent 38%
            ),
            linear-gradient(
              145deg,
              #14243d,
              #101c31
            );

          border-color:
            rgba(79,124,255,0.20);
        }

        .dashboard-dark
        .summary-card::before {
          opacity: 0.9;

          background:
            linear-gradient(
              90deg,
              #4f7cff,
              #8b5cf6,
              #ec4899
            );
        }

        .dashboard-dark
        .summary-card:hover {
          border-color:
            rgba(139,92,246,0.42);

          box-shadow:
            0 18px 45px
            rgba(0,0,0,0.30);
        }

        .dashboard-dark .dashboard-card {
          background:
            linear-gradient(
              145deg,
              #0c1a2d,
              #101f37
            );

          border-color:
            rgba(79,140,255,0.20);
        }

        .dashboard-dark .dashboard-card:hover {
          border-color:
            rgba(139,92,246,0.38);

          box-shadow:
            0 18px 45px
            rgba(0,0,0,0.28);
        }

        /* ======================================================
           LOADING
        ====================================================== */

        .dashboard-loading {
          min-height: 250px;

          display: flex;
          flex-direction: column;

          align-items: center;
          justify-content: center;

          gap: 12px;

          color: var(--text-muted);
        }

        .dashboard-loading-spinner {
          width: 30px;
          height: 30px;

          border: 3px solid
            rgba(79,99,245,0.15);

          border-top-color:
            var(--primary);

          border-radius: 50%;

          animation:
            dashboard-spin
            0.8s linear infinite;
        }

        @keyframes dashboard-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .dashboard-error {
          margin-bottom: 16px;

          padding: 12px 15px;

          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 12px;

          border:
            1px solid
            rgba(244,63,94,0.20);

          border-radius: 12px;

          background:
            rgba(244,63,94,0.07);

          color: var(--red);

          font-size: 11px;
          font-weight: 700;
        }

        .dashboard-refresh {
          display: inline-flex;
          align-items: center;
          justify-content: center;

          gap: 6px;

          padding: 7px 11px;

          border: 1px solid
            rgba(79,99,245,0.15);

          border-radius: 9px;

          background:
            rgba(79,99,245,0.08);

          color: var(--primary);

          cursor: pointer;

          font-size: 10px;
          font-weight: 800;
        }

        .dashboard-refresh:hover {
          background:
            rgba(79,99,245,0.14);
        }

        .dashboard-refresh svg {
          transition:
            transform 0.5s ease;
        }

        .dashboard-refresh:hover svg {
          transform: rotate(180deg);
        }

        /* ======================================================
           PAGE
        ====================================================== */

        .dashboard-page {
          padding: 30px;
          max-width: 1700px;
          margin: 0 auto;
        }

        .dashboard-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .dashboard-heading-left h1 {
          margin: 0;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 850;
          letter-spacing: -0.8px;

          background:
            linear-gradient(
              90deg,
              var(--text) 0%,
              var(--primary) 55%,
              var(--primary-2) 80%,
              var(--pink) 100%
            );

          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .dashboard-heading-left p {
          margin: 8px 0 0;
          color: var(--text-soft);
          font-size: 13px;
        }

        .dashboard-date {
          display: flex;
          align-items: center;
          gap: 8px;

          padding: 8px 12px;

          color: var(--text-soft);
          font-size: 12px;
          white-space: nowrap;

          border: 1px solid var(--border);
          border-radius: 10px;

          background: var(--date-bg);

          box-shadow:
            0 6px 20px rgba(72,83,140,0.05);
        }

        .dashboard-date svg {
          color: var(--primary);
        }

        .finova-dashboard button,
        .finova-dashboard select {
          color-scheme: inherit;
        }

        .finova-dashboard .period-select {
          color: var(--text);
          background-color: var(--surface);
          border-color: var(--border);
        }

        /* ======================================================
           SUMMARY
        ====================================================== */

        .summary-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 14px;
          margin-bottom: 16px;
        }

        .summary-card {
          position: relative;

          min-height: 160px;
          padding: 22px;

          border: 1px solid var(--border);
          border-radius: 20px;

          background:
            linear-gradient(
              145deg,
              rgba(255,255,255,1),
              rgba(250,248,255,1)
            );

          box-shadow: var(--shadow);

          overflow: hidden;

          transition:
            transform 0.22s ease,
            box-shadow 0.22s ease,
            border-color 0.22s ease;
        }

        .summary-card::before {
          content: "";

          position: absolute;

          top: 0;
          left: 20px;
          right: 20px;

          height: 3px;

          border-radius: 99px;

          background:
            linear-gradient(
              90deg,
              #4f7cff,
              #8b5cf6,
              #ec4899
            );

          opacity: 0.18;

          transition: opacity 0.2s ease;
        }

        .summary-card:hover {
          transform: translateY(-4px);

          box-shadow:
            0 18px 45px rgba(72,83,140,0.13);

          border-color:
            rgba(79,99,245,0.25);
        }

        .summary-card:hover::before {
          opacity: 1;
        }

        .dashboard-light
        .summary-grid
        .summary-card:nth-child(2) {
          background:
            radial-gradient(
              circle at 100% 0%,
              rgba(16,185,129,0.13),
              transparent 35%
            ),
            linear-gradient(
              145deg,
              #ffffff,
              #f3fff9
            );

          border-color:
            rgba(16,185,129,0.14);
        }

        .dashboard-light
        .summary-grid
        .summary-card:nth-child(2)::before {
          background:
            linear-gradient(
              90deg,
              #10b981,
              #34d399
            );

          opacity: 0.8;
        }

        .dashboard-light
        .summary-grid
        .summary-card:nth-child(3) {
          background:
            radial-gradient(
              circle at 100% 0%,
              rgba(244,63,94,0.12),
              transparent 35%
            ),
            linear-gradient(
              145deg,
              #ffffff,
              #fff6f8
            );

          border-color:
            rgba(244,63,94,0.14);
        }

        .dashboard-light
        .summary-grid
        .summary-card:nth-child(3)::before {
          background:
            linear-gradient(
              90deg,
              #f43f5e,
              #fb7185
            );

          opacity: 0.8;
        }

        .dashboard-light
        .summary-grid
        .summary-card:nth-child(4) {
          background:
            radial-gradient(
              circle at 100% 0%,
              rgba(79,124,255,0.14),
              transparent 35%
            ),
            linear-gradient(
              145deg,
              #ffffff,
              #f4f7ff
            );

          border-color:
            rgba(79,124,255,0.15);
        }

        .dashboard-light
        .summary-grid
        .summary-card:nth-child(4)::before {
          background:
            linear-gradient(
              90deg,
              #4f7cff,
              #8b5cf6
            );

          opacity: 0.8;
        }

        .summary-card.balance-card {
          background:
            radial-gradient(
              circle at 92% 20%,
              rgba(79,124,255,0.20),
              transparent 28%
            ),
            radial-gradient(
              circle at 78% 100%,
              rgba(139,92,246,0.13),
              transparent 35%
            ),
            radial-gradient(
              circle at 15% 90%,
              rgba(34,211,238,0.08),
              transparent 28%
            ),
            var(--surface);
        }

        .dashboard-dark .summary-card.balance-card {
          background:
            radial-gradient(
              circle at 92% 20%,
              rgba(79,140,255,0.20),
              transparent 30%
            ),
            radial-gradient(
              circle at 78% 100%,
              rgba(139,92,246,0.18),
              transparent 35%
            ),
            radial-gradient(
              circle at 15% 90%,
              rgba(34,211,238,0.08),
              transparent 30%
            ),
            #0c1a2d;
        }

        .summary-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .summary-label {
          display: flex;
          align-items: center;
          gap: 8px;

          color: var(--text-soft);
          font-size: 12px;
          font-weight: 700;
        }

        .summary-label svg {
          color: var(--primary);

          filter:
            drop-shadow(
              0 2px 6px rgba(79,99,245,0.3)
            );
        }

        .eye-button {
          width: 32px;
          height: 32px;

          display: grid;
          place-items: center;

          border: 1px solid
            rgba(79,99,245,0.14);

          border-radius: 10px;

          cursor: pointer;

          color: var(--text-soft);

          background:
            linear-gradient(
              135deg,
              rgba(79,99,245,0.11),
              rgba(139,92,246,0.10)
            );

          transition:
            transform 0.2s ease,
            color 0.2s ease,
            background 0.2s ease;
        }

        .eye-button:hover {
          color: var(--primary);

          background:
            linear-gradient(
              135deg,
              rgba(79,99,245,0.18),
              rgba(139,92,246,0.16)
            );

          transform: scale(1.06);
        }

        .summary-value {
          position: relative;
          z-index: 2;

          margin-top: 17px;

          font-size: 30px;
          line-height: 1;

          font-weight: 850;

          letter-spacing: -1px;
        }

        .summary-change {
          display: flex;
          align-items: center;
          gap: 4px;

          margin-top: 10px;

          font-size: 11px;
          font-weight: 750;
        }

        .summary-change span {
          color: var(--text-muted);
          font-weight: 500;
        }

        .positive {
          color: var(--green);
        }

        .negative {
          color: var(--red);
        }

        .blue-text {
          color: var(--primary);
        }

        .balance-chart {
          position: absolute;

          right: 0;
          bottom: 0;

          width: 48%;
          height: 100px;

          pointer-events: none;
        }

        .balance-chart svg {
          width: 100%;
          height: 100%;
        }

        .balance-glow {
          fill: rgba(79,124,255,0.10);
        }

        .balance-line {
          fill: none;

          stroke: #4f86ff;
          stroke-width: 3;

          stroke-linecap: round;

          filter:
            drop-shadow(
              0 3px 7px
              rgba(79,134,255,0.25)
            );
        }

        .mini-icon {
          width: 40px;
          height: 40px;

          display: grid;
          place-items: center;

          border-radius: 12px;

          position: relative;
          overflow: hidden;
        }

        .mini-icon::after {
          content: "";

          position: absolute;

          width: 35px;
          height: 35px;

          border-radius: 50%;

          background: rgba(255,255,255,0.12);

          top: -17px;
          right: -17px;
        }

        .mini-icon.green {
          color: #00a878;

          background:
            linear-gradient(
              135deg,
              rgba(16,185,129,0.16),
              rgba(34,197,94,0.07)
            );
        }

        .mini-icon.red {
          color: #ef4444;

          background:
            linear-gradient(
              135deg,
              rgba(239,68,68,0.16),
              rgba(244,63,94,0.07)
            );
        }

        .mini-icon.blue {
          color: #357cff;

          background:
            linear-gradient(
              135deg,
              rgba(59,130,246,0.16),
              rgba(139,92,246,0.08)
            );
        }

        .mini-title {
          margin-top: 15px;

          color: var(--text-soft);

          font-size: 11px;
          font-weight: 650;
        }

        .mini-value {
          margin-top: 7px;

          font-size: 20px;
          font-weight: 850;
          letter-spacing: -0.4px;
        }

        .mini-change {
          margin-top: 7px;

          font-size: 10px;
          font-weight: 750;
        }

        /* ======================================================
           MAIN GRID
        ====================================================== */

        .dashboard-content-grid {
          display: grid;

          grid-template-columns:
            minmax(0, 1.25fr)
            minmax(0, 1fr)
            minmax(240px, 0.75fr);

          gap: 14px;

          align-items: stretch;
        }

        .dashboard-card {
          min-width: 0;
          min-height: 330px;

          border: 1px solid var(--border);
          border-radius: 20px;

          background: var(--surface);
          box-shadow: var(--shadow);

          overflow: hidden;

          transition:
            background 0.25s ease,
            border-color 0.25s ease,
            box-shadow 0.25s ease;
        }

        .dashboard-light .dashboard-card {
          background:
            linear-gradient(
              145deg,
              rgba(255,255,255,0.98),
              rgba(250,248,255,0.98)
            );
        }

        .dashboard-card:hover {
          border-color:
            rgba(79,99,245,0.18);

          box-shadow:
            0 15px 40px
            rgba(46,58,104,0.09);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;

          gap: 12px;

          padding: 20px 20px 8px;
        }

        .card-title {
          margin: 0;

          font-size: 14px;
          font-weight: 850;
        }

        .card-subtitle {
          margin: 5px 0 0;

          color: var(--text-muted);

          font-size: 10px;
        }

        .card-action {
          border: 0;

          background: transparent;

          color: var(--primary);

          font-size: 10px;
          font-weight: 800;

          cursor: pointer;

          text-decoration: none;
        }

        .period-select {
          padding: 4px 2px;

          border: 0;
          outline: none;

          background: transparent;

          color: var(--primary);

          font-size: 10px;
          font-weight: 800;

          cursor: pointer;
        }

        /* ======================================================
           SPENDING
        ====================================================== */

        .spending-body {
          display: flex;
          align-items: center;

          gap: 28px;

          min-height: 300px;

          padding: 15px 24px 25px;
        }

        .donut-wrap {
          position: relative;

          flex: 0 0 210px;

          width: 210px;
          height: 210px;

          display: grid;
          place-items: center;
        }

        .donut {
          width: 190px;
          height: 190px;

          border-radius: 50%;

          position: relative;

          transform: rotate(-90deg);

          box-shadow:
            0 8px 25px
            rgba(79,99,245,0.12);
        }

        .donut::before {
          content: "";

          position: absolute;

          inset: -5px;

          border-radius: 50%;

          background: transparent;

          box-shadow:
            0 0 0 1px
            rgba(255,255,255,0.30);
        }

        .donut::after {
          content: "";

          position: absolute;

          inset: 39px;

          border-radius: 50%;

          background: var(--surface);

          transition: background 0.25s ease;

          box-shadow:
            inset 0 0 20px
            rgba(46,58,104,0.05);
        }

        .donut-center {
          position: absolute;

          z-index: 2;

          text-align: center;
        }

        .donut-total {
          font-size: 17px;
          font-weight: 850;
        }

        .donut-label {
          margin-top: 4px;

          color: var(--text-muted);

          font-size: 9px;
        }

        .legend {
          display: flex;

          flex-direction: column;

          gap: 13px;

          flex: 1;
        }

        .legend-item {
          display: flex;

          align-items: center;
          justify-content: space-between;

          gap: 15px;

          font-size: 10px;
        }

        .legend-name {
          display: flex;

          align-items: center;

          gap: 8px;

          color: var(--text-soft);
        }

        .legend-dot {
          width: 8px;
          height: 8px;

          border-radius: 50%;

          flex: 0 0 auto;
        }

        .legend-percent {
          color: var(--text);

          font-weight: 850;
        }

        /* ======================================================
           TRANSACTIONS
        ====================================================== */

        .transaction-list {
          padding: 5px 20px 12px;
        }

        .transaction-row {
          display: flex;

          align-items: center;

          gap: 11px;

          padding: 14px 0;

          border-bottom: 1px solid var(--border);

          transition:
            transform 0.18s ease,
            padding-left 0.18s ease;
        }

        .transaction-row:hover {
          transform: translateX(3px);
        }

        .transaction-row:last-child {
          border-bottom: 0;
        }

        .transaction-icon {
          width: 35px;
          height: 35px;

          flex: 0 0 35px;

          display: grid;
          place-items: center;

          border-radius: 10px;
        }

        .transaction-icon.blue {
          color: #4386ff;
          background:
            linear-gradient(
              135deg,
              rgba(67,134,255,0.16),
              rgba(59,130,246,0.06)
            );
        }

        .transaction-icon.orange {
          color: #f59e0b;
          background:
            linear-gradient(
              135deg,
              rgba(245,158,11,0.17),
              rgba(251,191,36,0.06)
            );
        }

        .transaction-icon.green {
          color: #10b981;
          background:
            linear-gradient(
              135deg,
              rgba(16,185,129,0.17),
              rgba(34,197,94,0.06)
            );
        }

        .transaction-icon.red {
          color: #ef4444;
          background:
            linear-gradient(
              135deg,
              rgba(239,68,68,0.17),
              rgba(244,63,94,0.06)
            );
        }

        .transaction-icon.purple {
          color: #8b5cf6;
          background:
            linear-gradient(
              135deg,
              rgba(139,92,246,0.17),
              rgba(168,85,247,0.06)
            );
        }

        .transaction-info {
          min-width: 0;
          flex: 1;
        }

        .transaction-name {
          overflow: hidden;

          color: var(--text);

          font-size: 11px;
          font-weight: 750;

          white-space: nowrap;
          text-overflow: ellipsis;
        }

        .transaction-date {
          margin-top: 4px;

          color: var(--text-muted);

          font-size: 8px;
        }

        .transaction-amount {
          font-size: 10px;
          font-weight: 850;

          white-space: nowrap;
        }

        /* ======================================================
           EMPTY STATES
        ====================================================== */

        .empty-state {
          min-height: 300px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 30px 24px;
        }

        .empty-state-icon {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          margin-bottom: 15px;
          border-radius: 16px;
          color: var(--primary);
          background:
            linear-gradient(
              135deg,
              rgba(79,99,245,0.16),
              rgba(139,92,246,0.11)
            );
          box-shadow:
            0 10px 30px rgba(79,99,245,0.08);
        }

        .dashboard-dark .empty-state-icon {
          background:
            linear-gradient(
              135deg,
              rgba(79,140,255,0.16),
              rgba(139,92,246,0.15)
            );
          box-shadow:
            0 10px 30px rgba(0,0,0,0.14);
        }

        .empty-state-title {
          margin: 0;
          color: var(--text);
          font-size: 14px;
          line-height: 1.3;
          font-weight: 850;
          letter-spacing: -0.2px;
        }

        .empty-state-text {
          max-width: 290px;
          margin-top: 7px;
          color: var(--text-muted);
          font-size: 10px;
          line-height: 1.6;
        }

        .empty-state-action {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 15px;
          min-height: 34px;
          padding: 0 13px;
          border: 0;
          border-radius: 9px;
          background:
            linear-gradient(
              100deg,
              #3f82f5,
              #725cf5 50%,
              #a855f7
            );
          color: white;
          font-size: 9px;
          font-weight: 800;
          text-decoration: none;
          box-shadow:
            0 8px 20px rgba(89,99,245,0.20);
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .empty-state-action:hover {
          transform: translateY(-1px);
          box-shadow:
            0 11px 24px rgba(89,99,245,0.28);
        }

        /* ======================================================
           AI CARD
        ====================================================== */

        .ai-card {
          position: relative;

          min-height: 330px;

          overflow: hidden;

          background:
            radial-gradient(
              circle at 90% 8%,
              rgba(139,92,246,0.22),
              transparent 30%
            ),
            radial-gradient(
              circle at 10% 90%,
              rgba(34,211,238,0.08),
              transparent 30%
            ),
            linear-gradient(
              145deg,
              var(--surface) 0%,
              var(--surface-soft) 100%
            );
        }

        .dashboard-dark .ai-card {
          background:
            radial-gradient(
              circle at 90% 8%,
              rgba(139,92,246,0.34),
              transparent 34%
            ),
            radial-gradient(
              circle at 15% 85%,
              rgba(34,211,238,0.11),
              transparent 30%
            ),
            radial-gradient(
              circle at 20% 20%,
              rgba(236,72,153,0.07),
              transparent 28%
            ),
            linear-gradient(
              145deg,
              #101c34 0%,
              #121b34 100%
            );
        }

        .ai-card::before {
          content: "";

          position: absolute;

          left: -80px;
          bottom: -90px;

          width: 180px;
          height: 180px;

          border-radius: 50%;

          background:
            radial-gradient(
              circle,
              rgba(79,99,245,0.12),
              transparent 65%
            );
        }

        .ai-ring {
          position: absolute;

          top: -80px;
          right: -75px;

          width: 180px;
          height: 180px;

          border:
            1px solid
            rgba(139,92,246,0.18);

          border-radius: 50%;
        }

        .ai-ring::after {
          content: "";

          position: absolute;

          inset: 20px;

          border:
            1px solid
            rgba(34,211,238,0.13);

          border-radius: 50%;
        }

        .ai-ring::before {
          content: "";

          position: absolute;

          inset: 43px;

          border:
            1px solid
            rgba(139,92,246,0.10);

          border-radius: 50%;
        }

        .ai-status {
          position: absolute;

          top: 20px;
          right: 20px;

          display: flex;

          align-items: center;

          gap: 6px;

          padding: 6px 10px;

          border-radius: 20px;

          background:
            rgba(16,185,129,0.10);

          border:
            1px solid
            rgba(16,185,129,0.12);

          color: #0bb783;

          font-size: 8px;
          font-weight: 800;

          z-index: 3;
        }

        .status-dot {
          width: 6px;
          height: 6px;

          border-radius: 50%;

          background: #10b981;

          box-shadow:
            0 0 0 3px
            rgba(16,185,129,0.08),
            0 0 9px
            rgba(16,185,129,0.40);
        }

        .ai-character {
          position: absolute;

          top: 26px;
          right: 16px;

          width: 150px;
          height: 150px;

          z-index: 1;

          pointer-events: none;

          filter:
            drop-shadow(
              0 10px 20px
              rgba(79,99,245,0.08)
            );
        }

        .ai-character-svg {
          width: 100%;
          height: 100%;

          display: block;
        }

        .ai-content {
          position: absolute;

          left: 20px;
          right: 20px;
          bottom: 20px;

          z-index: 2;
        }

        .ai-label {
          display: inline-flex;

          align-items: center;

          padding: 4px 8px;

          border-radius: 6px;

          color: #745cff;

          background:
            rgba(116,92,255,0.08);

          font-size: 9px;
          font-weight: 850;

          letter-spacing: 0.7px;

          text-transform: uppercase;
        }

        .dashboard-dark .ai-label {
          color: #c0b5ff;

          background:
            rgba(139,92,246,0.16);
        }

        .ai-title {
          max-width: 240px;

          margin: 8px 0 0;

          font-size: 18px;
          line-height: 1.25;

          font-weight: 850;

          letter-spacing: -0.4px;
        }

        .ai-description {
          max-width: 260px;

          margin: 9px 0 0;

          color: var(--text-soft);

          font-size: 10px;
          line-height: 1.55;
        }

        .ai-button {
          width: 100%;
          height: 38px;

          margin-top: 15px;

          display: flex;

          align-items: center;
          justify-content: center;

          gap: 7px;

          border: 0;

          border-radius: 10px;

          background:
            linear-gradient(
              100deg,
              #3f82f5 0%,
              #725cf5 50%,
              #a855f7 100%
            );

          color: white;

          font-size: 10px;
          font-weight: 850;

          cursor: pointer;

          box-shadow:
            0 8px 22px
            rgba(89,99,245,0.25);
        }

        /* ======================================================
           QUICK
        ====================================================== */

        .quick-section {
          display: grid;

          grid-template-columns:
            1fr 1fr 1fr;

          gap: 14px;

          margin-top: 14px;
        }

        .quick-card {
          position: relative;

          display: flex;

          align-items: center;

          gap: 13px;

          padding: 16px 18px;

          border: 1px solid var(--border);

          border-radius: 17px;

          background: var(--surface);

          box-shadow:
            0 8px 25px
            rgba(46,58,104,0.04);

          overflow: hidden;
        }

        .dashboard-light
        .quick-card:nth-child(1) {
          background:
            radial-gradient(
              circle at 100% 100%,
              rgba(79,124,255,0.10),
              transparent 40%
            ),
            linear-gradient(
              145deg,
              #ffffff,
              #f5f8ff
            );
        }

        .dashboard-light
        .quick-card:nth-child(2) {
          background:
            radial-gradient(
              circle at 100% 100%,
              rgba(245,158,11,0.10),
              transparent 40%
            ),
            linear-gradient(
              145deg,
              #ffffff,
              #fffaf0
            );
        }

        .dashboard-light
        .quick-card:nth-child(3) {
          background:
            radial-gradient(
              circle at 100% 100%,
              rgba(16,185,129,0.10),
              transparent 40%
            ),
            linear-gradient(
              145deg,
              #ffffff,
              #f3fffa
            );
        }

        .quick-icon {
          width: 40px;
          height: 40px;

          display: grid;
          place-items: center;

          flex: 0 0 auto;

          border-radius: 12px;

          color: #765ff7;

          background:
            linear-gradient(
              135deg,
              rgba(118,95,247,0.15),
              rgba(236,72,153,0.07)
            );
        }

        .dashboard-light
        .quick-card:nth-child(1)
        .quick-icon {
          color: #4f7cff;
        }

        .dashboard-light
        .quick-card:nth-child(2)
        .quick-icon {
          color: #f59e0b;
        }

        .dashboard-light
        .quick-card:nth-child(3)
        .quick-icon {
          color: #10b981;
        }

        .quick-title {
          font-size: 11px;
          font-weight: 850;
        }

        .quick-text {
          margin-top: 4px;

          color: var(--text-muted);

          font-size: 9px;
          line-height: 1.4;
        }

        /* ======================================================
           RESPONSIVE
        ====================================================== */

        @media (max-width: 1200px) {

          .summary-grid {
            grid-template-columns:
              1.7fr 1fr 1fr;
          }

          .dashboard-content-grid {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          }

          .ai-card {
            grid-column: 1 / -1;
            min-height: 300px;
          }

          .ai-character {
            right: 90px;
          }
        }

        @media (max-width: 900px) {

          .dashboard-page {
            padding: 20px;
          }

          .summary-grid {
            grid-template-columns: 1fr 1fr;
          }

          .balance-card {
            grid-column: span 2;
          }

          .dashboard-content-grid {
            grid-template-columns: 1fr;
          }

          .ai-card {
            grid-column: auto;
          }

          .quick-section {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {

          .dashboard-page {
            padding: 15px;
          }

          .dashboard-card {
            min-height: 310px;
          }

          .empty-state {
            min-height: 260px;
            padding: 24px 18px;
          }

          .dashboard-heading {
            align-items: flex-start;

            flex-direction: column;
          }

          .dashboard-heading-left h1 {
            font-size: 23px;
          }

          .summary-grid {
            grid-template-columns: 1fr;
          }

          .balance-card {
            grid-column: auto;
          }

          .summary-card {
            min-height: 140px;
          }

          .spending-body {
            flex-direction: column;

            padding-top: 20px;
          }

          .donut-wrap {
            flex-basis: 190px;

            width: 190px;
            height: 190px;
          }

          .donut {
            width: 170px;
            height: 170px;
          }

          .donut::after {
            inset: 35px;
          }

          .legend {
            width: 100%;
          }

          .ai-character {
            width: 125px;
            height: 125px;

            right: 5px;
            top: 35px;
          }

          .ai-title {
            max-width: 190px;

            font-size: 16px;
          }

          .ai-description {
            max-width: 200px;
          }
        }

        @media (max-width: 420px) {

          .dashboard-page {
            padding: 12px;
          }

          .dashboard-heading-left h1 {
            font-size: 21px;
          }

          .dashboard-date {
            font-size: 10px;
          }

          .summary-card {
            padding: 18px;
          }

          .summary-value {
            font-size: 27px;
          }

          .spending-body {
            padding-left: 16px;
            padding-right: 16px;
          }

          .ai-card {
            min-height: 320px;
          }

          .ai-character {
            width: 110px;
            height: 110px;

            right: 0;
            top: 40px;
          }

          .ai-content {
            left: 17px;
            right: 17px;
            bottom: 17px;
          }
        }

      `}</style>

      {/* ========================================================
          PAGE
      ======================================================== */}

      <main className="dashboard-page">

        {/* ======================================================
            HEADER
        ====================================================== */}

        <section className="dashboard-heading">

          <div className="dashboard-heading-left">

            <h1>
              Good Morning, {userName}! <span>👋</span>
            </h1>

            <p>
              Here's what's happening with your
              money today.
            </p>

          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >

            <button
              className="dashboard-refresh"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Refresh dashboard"
            >
              <RefreshCw
                size={13}
                style={{
                  animation: refreshing
                    ? "dashboard-spin 0.8s linear infinite"
                    : "none",
                }}
              />

              {refreshing
                ? "Refreshing..."
                : "Refresh"}
            </button>

            <div className="dashboard-date">
              <CalendarDays size={13} />
              {currentDate}
            </div>

          </div>

        </section>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="dashboard-error">

            <span>
              {error}
            </span>

            <button
              className="dashboard-refresh"
              onClick={handleRefresh}
            >
              Retry
            </button>

          </div>
        )}

        {/* ======================================================
            LOADING
        ====================================================== */}

        {loading ? (

          <div className="dashboard-card">
            <div className="dashboard-loading">

              <div className="dashboard-loading-spinner" />

              <div>
                Loading your financial dashboard...
              </div>

            </div>
          </div>

        ) : (

          <>

            {/* ==================================================
                SUMMARY CARDS
            ================================================== */}

            <section className="summary-grid">

              {/* BALANCE */}

              <div className="summary-card balance-card">

                <div className="summary-top">

                  <div className="summary-label">
                    <Wallet size={14} />
                    Total Balance
                  </div>

                  <button
                    className="eye-button"
                    onClick={() =>
                      setShowBalance(
                        (value) => !value
                      )
                    }
                    aria-label="Toggle balance"
                  >

                    {showBalance ? (
                      <Eye size={15} />
                    ) : (
                      <EyeOff size={15} />
                    )}

                  </button>

                </div>

                <div className="summary-value">

                  {showBalance
                    ? formatCurrency(balance)
                    : "••••••"}

                </div>

                <div className="summary-change blue-text">

                  {balance !== 0
                    ? "Current account balance"
                    : "No balance data yet"}

                </div>

                <div className="balance-chart">

                  <svg
                    viewBox="0 0 300 100"
                    preserveAspectRatio="none"
                  >

                    <path
                      className="balance-glow"
                      d="
                        M0 90
                        C20 83 28 87 43 75
                        C58 63 65 79 82 68
                        C98 56 108 69 125 57
                        C143 43 152 62 169 47
                        C185 34 198 49 215 37
                        C233 24 246 39 262 28
                        C278 17 289 23 300 7
                        L300 100
                        L0 100
                        Z
                      "
                    />

                    <path
                      className="balance-line"
                      d="
                        M0 75
                        C20 68 28 72 43 60
                        C58 48 65 64 82 53
                        C98 41 108 54 125 42
                        C143 28 152 47 169 32
                        C185 19 198 34 215 22
                        C233 9 246 24 262 13
                        C278 2 289 8 300 -8
                      "
                    />

                  </svg>

                </div>

              </div>

              {/* INCOME */}

              <div className="summary-card">

                <div className="mini-icon green">
                  <ArrowDownRight size={18} />
                </div>

                <div className="mini-title">
                  Income
                </div>

                <div className="mini-value">
                  {formatCurrency(finalIncome)}
                </div>

                <div className="mini-change positive">

                  {finalIncome > 0
                    ? "Real income data"
                    : "No income data yet"}

                </div>

              </div>

              {/* EXPENSES */}

              <div className="summary-card">

                <div className="mini-icon red">
                  <ArrowUpRight size={18} />
                </div>

                <div className="mini-title">
                  Expenses
                </div>

                <div className="mini-value">
                  {formatCurrency(finalExpenses)}
                </div>

                <div className="mini-change negative">

                  {finalExpenses > 0
                    ? "Real expense data"
                    : "No expense data yet"}

                </div>

              </div>

              {/* SAVINGS */}

              <div className="summary-card">

                <div className="mini-icon blue">
                  <PiggyBank size={18} />
                </div>

                <div className="mini-title">
                  Savings
                </div>

                <div className="mini-value">
                  {formatCurrency(finalSavings)}
                </div>

                <div className="mini-change blue-text">

                  {finalSavings !== 0
                    ? "Income minus expenses"
                    : "No savings data yet"}

                </div>

              </div>

            </section>

            {/* ==================================================
                MAIN CONTENT
            ================================================== */}

            <section className="dashboard-content-grid">

              {/* ==================================================
                  SPENDING OVERVIEW
              ================================================== */}

              <div className="dashboard-card">

                <div className="card-header">

                  <div>

                    <h2 className="card-title">
                      Spending Overview
                    </h2>

                    <p className="card-subtitle">
                      Your spending this month
                    </p>

                  </div>

                  <select
                    className="period-select"
                    value={period}
                    onChange={(e) =>
                      setPeriod(
                        e.target.value
                      )
                    }
                  >

                    <option>
                      This Month
                    </option>

                    <option>
                      Last Month
                    </option>

                    <option>
                      This Year
                    </option>

                  </select>

                </div>

                {spending.length > 0 ? (

                  <div className="spending-body">

                    <div className="donut-wrap">

                      <div
                        className="donut"
                        style={{
                          background:
                            donutGradient,
                        }}
                      />

                      <div className="donut-center">

                        <div className="donut-total">
                          {formatCurrency(
                            spendingTotal
                          )}
                        </div>

                        <div className="donut-label">
                          Total Spent
                        </div>

                      </div>

                    </div>

                    <div className="legend">

                      {spending.map(
                        (item, index) => (

                          <div
                            className="legend-item"
                            key={
                              `${item.name}-${index}`
                            }
                          >

                            <div className="legend-name">

                              <span
                                className="legend-dot"
                                style={{
                                  background:
                                    item.color,
                                }}
                              />

                              {item.name}

                            </div>

                            <div className="legend-percent">
                              {item.value}%
                            </div>

                          </div>

                        )
                      )}

                    </div>

                  </div>

                ) : (

                  <div className="empty-state">

                    <div className="empty-state-icon">
                      <PiggyBank size={21} />
                    </div>

                    <div className="empty-state-title">
                      No spending data yet
                    </div>

                    <div className="empty-state-text">
                      Add your transactions to see your
                      spending overview here.
                    </div>

                  </div>

                )}

              </div>

              {/* ==================================================
                  RECENT TRANSACTIONS
              ================================================== */}

              <div className="dashboard-card">

                <div className="card-header">

                  <div>

                    <h2 className="card-title">
                      Recent Transactions
                    </h2>

                    <p className="card-subtitle">
                      Your latest financial activity
                    </p>

                  </div>

                  <Link
                    to="/transactions"
                    className="card-action"
                  >
                    View All →
                  </Link>

                </div>

                {transactions.length > 0 ? (

                  <div className="transaction-list">

                    {transactions.map(
                      (transaction, index) => {

                        const Icon =
                          getTransactionIcon(
                            transaction
                          );

                        const type =
                          getTransactionType(
                            transaction
                          );

                        const iconClass =
                          getTransactionColor(
                            transaction
                          );

                        return (

                          <div
                            className="transaction-row"
                            key={
                              transaction._id ||
                              transaction.id ||
                              `${getTransactionName(
                                transaction
                              )}-${index}`
                            }
                          >

                            <div
                              className={`transaction-icon ${iconClass}`}
                            >

                              <Icon size={15} />

                            </div>

                            <div className="transaction-info">

                              <div className="transaction-name">
                                {getTransactionName(
                                  transaction
                                )}
                              </div>

                              <div className="transaction-date">
                                {getTransactionDate(
                                  transaction
                                )}
                              </div>

                            </div>

                            <div
                              className={`transaction-amount ${
                                type === "income"
                                  ? "positive"
                                  : "negative"
                              }`}
                            >
                              {getTransactionAmount(
                                transaction
                              )}
                            </div>

                          </div>

                        );
                      }
                    )}

                  </div>

                ) : (

                  <div className="empty-state">

                    <div className="empty-state-icon">
                      <Wallet size={21} />
                    </div>

                    <div className="empty-state-title">
                      No transactions yet
                    </div>

                    <div className="empty-state-text">
                      Your recent transactions will
                      appear here after you add them.
                    </div>

                  </div>

                )}

              </div>

              {/* ==================================================
                  FINOVA AI
              ================================================== */}

              <div className="dashboard-card ai-card">

                <div className="ai-ring" />

                <div className="ai-status">

                  <span className="status-dot" />

                  AI Online

                </div>

                <div className="ai-character">

                  {theme === "dark" ? (
                    <BoyIllustration />
                  ) : (
                    <GirlIllustration />
                  )}

                </div>

                <div className="ai-content">

                  <div className="ai-label">
                    Finova AI
                  </div>

                  <h2 className="ai-title">

                    {theme === "dark"
                      ? "Let's make your money smarter."
                      : "Your goals are valid! 💜"}

                  </h2>

                  <p className="ai-description">

                    {transactions.length > 0
                      ? "I can now use your financial activity to help you understand spending, saving, and your financial goals."
                      : "Add your financial data and get personalized guidance to help you reach your financial goals."}

                  </p>

                  <button
                    className="ai-button"
                    onClick={() => {
                      window.location.href =
                        "/ai";
                    }}
                  >

                    Chat with Finova AI

                    <ArrowRight size={13} />

                  </button>

                </div>

              </div>

            </section>

            <AIInsightCard />

            {/* ======================================================
                QUICK INSIGHTS
            ====================================================== */}

            <section className="quick-section">

              {/* SMART SPENDING */}

              <div className="quick-card">

                <div className="quick-icon">
                  <Sparkles size={17} />
                </div>

                <div>

                  <div className="quick-title">
                    Smart Spending
                  </div>

                  <div className="quick-text">

                    {transactions.length > 0
                      ? "Your transaction data is available for spending analysis."
                      : "Add transactions to receive spending insights."}

                  </div>

                </div>

              </div>

              {/* AI RECOMMENDATION */}

              <div className="quick-card">

                <div className="quick-icon">
                  <Lightbulb size={17} />
                </div>

                <div>

                  <div className="quick-title">
                    AI Recommendation
                  </div>

                  <div className="quick-text">

                    {transactions.length > 0
                      ? "Finova AI can analyze your financial activity."
                      : "Add financial data to receive personalized recommendations."}

                  </div>

                </div>

              </div>

              {/* SAVINGS */}

              <div className="quick-card">

                <div className="quick-icon">
                  <TrendingUp size={17} />
                </div>

                <div>

                  <div className="quick-title">
                    Savings Progress
                  </div>

                  <div className="quick-text">

                    {finalSavings !== 0
                      ? `Current savings: ${formatCurrency(
                          finalSavings
                        )}`
                      : "Add your savings goals to track your progress."}

                  </div>

                </div>

              </div>

            </section>

          </>

        )}

      </main>

    </div>
  );
};

export default Dashboard;