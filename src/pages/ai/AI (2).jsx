import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ArrowRight,
  BarChart3,
  Bot,
  Brain,
  ChevronRight,
  Lightbulb,
  PieChart,
  RefreshCw,
  Send,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useOutletContext } from "react-router-dom";
import api from "../../api/axios";
import { getAIOverview, sendAIMessage } from "../../services/aiService";

/* =========================================================
   FINOVA AI ASSISTANT
   Dashboard-matching design
========================================================= */


/* =========================================================
   HELPERS
========================================================= */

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


const formatMoney = (value) =>
  `₹${Math.round(Number(value) || 0).toLocaleString(
    "en-IN"
  )}`;


const extractData = (response) => {
  const payload = response?.data;

  return (
    payload?.data ||
    payload?.dashboard ||
    payload?.result ||
    payload ||
    null
  );
};


const extractArray = (response, keys = []) => {
  const payload = response?.data;

  for (const key of keys) {
    if (Array.isArray(payload?.[key])) {
      return payload[key];
    }

    if (Array.isArray(payload?.data?.[key])) {
      return payload.data[key];
    }
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  return [];
};


const getTransactionAmount = (transaction) =>
  getNumber(
    transaction?.amount,
    transaction?.value,
    transaction?.total
  );


const getTransactionType = (transaction) => {
  const type = String(
    transaction?.type ||
      transaction?.transactionType ||
      transaction?.kind ||
      ""
  ).toLowerCase();

  if (
    type.includes("income") ||
    type.includes("credit") ||
    type.includes("earning")
  ) {
    return "income";
  }

  return "expense";
};


const getCategory = (transaction) =>
  transaction?.category ||
  transaction?.expenseCategory ||
  transaction?.type ||
  "Other";


const calculateCategoryBreakdown = (transactions) => {
  const map = {};

  transactions.forEach((transaction) => {
    if (getTransactionType(transaction) !== "expense") {
      return;
    }

    const category = getCategory(transaction);
    const amount = getTransactionAmount(transaction);

    map[category] =
      (map[category] || 0) + amount;
  });

  return Object.entries(map)
    .map(([name, amount]) => ({
      name,
      amount,
    }))
    .sort((a, b) => b.amount - a.amount);
};


/* =========================================================
   GIRL AI
========================================================= */

function GirlAI({ dark }) {
  return (
    <svg
      className="ai-character-svg"
      viewBox="0 0 260 300"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="130"
        cy="145"
        r="105"
        fill={
          dark
            ? "#292354"
            : "#eee9ff"
        }
      />

      <circle
        cx="195"
        cy="75"
        r="12"
        fill={
          dark
            ? "#8b5cf6"
            : "#c084fc"
        }
        opacity=".45"
      />

      <circle
        cx="55"
        cy="105"
        r="8"
        fill={
          dark
            ? "#38bdf8"
            : "#818cf8"
        }
        opacity=".5"
      />

      <path
        d="M73 116 C66 70 92 37 132 39 C174 39 196 70 189 120 L174 196 C167 220 94 220 83 193 Z"
        fill="#30265f"
      />

      <path
        d="M111 179 L111 211 C111 221 151 221 151 211 L151 178 Z"
        fill="#f2b18e"
      />

      <ellipse
        cx="131"
        cy="128"
        rx="48"
        ry="58"
        fill="#ffc5a4"
      />

      <path
        d="M84 118 C79 78 99 53 133 53 C169 53 188 78 181 121 C169 107 160 91 157 76 C139 91 117 98 91 97 Z"
        fill="#352768"
      />

      <path
        d="M84 108 C69 132 75 173 97 189 L106 158 L101 116 Z"
        fill="#352768"
      />

      <path
        d="M177 108 C193 133 188 172 165 190 L157 158 L161 116 Z"
        fill="#352768"
      />

      <circle
        cx="83"
        cy="132"
        r="8"
        fill="#f3b18e"
      />

      <circle
        cx="179"
        cy="132"
        r="8"
        fill="#f3b18e"
      />

      <ellipse
        cx="112"
        cy="127"
        rx="5"
        ry="7"
        fill="#24213b"
      />

      <ellipse
        cx="150"
        cy="127"
        rx="5"
        ry="7"
        fill="#24213b"
      />

      <circle
        cx="114"
        cy="125"
        r="1.8"
        fill="white"
      />

      <circle
        cx="152"
        cy="125"
        r="1.8"
        fill="white"
      />

      <path
        d="M104 113 Q112 108 120 113"
        fill="none"
        stroke="#47345e"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M143 113 Q151 108 159 113"
        fill="none"
        stroke="#47345e"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M130 127 Q126 139 131 142 Q135 143 138 140"
        fill="none"
        stroke="#d99073"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path
        d="M119 151 Q131 160 143 151"
        fill="none"
        stroke="#a94f66"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <ellipse
        cx="103"
        cy="146"
        rx="9"
        ry="5"
        fill="#f28d91"
        opacity=".28"
      />

      <ellipse
        cx="159"
        cy="146"
        rx="9"
        ry="5"
        fill="#f28d91"
        opacity=".28"
      />

      <path
        d="M87 274 C88 231 101 204 130 201 C160 204 174 231 175 274 Z"
        fill={
          dark
            ? "#7667f5"
            : "#7c5cff"
        }
      />

      <path
        d="M112 210 Q130 225 149 210 L156 274 L104 274 Z"
        fill={
          dark
            ? "#6658dc"
            : "#6f50ef"
        }
      />

      <path
        d="M112 204 L130 221 L149 204 L153 217 L130 237 L108 217 Z"
        fill="white"
        opacity=".95"
      />

      <path
        d="M91 230 Q72 244 67 268"
        fill="none"
        stroke="#ffc5a4"
        strokeWidth="17"
        strokeLinecap="round"
      />

      <path
        d="M169 230 Q188 244 193 268"
        fill="none"
        stroke="#ffc5a4"
        strokeWidth="17"
        strokeLinecap="round"
      />

      <g transform="translate(190 165)">
        <circle
          cx="0"
          cy="0"
          r="25"
          fill={
            dark
              ? "#332b63"
              : "white"
          }
          stroke={
            dark
              ? "#6859e8"
              : "#ddd7ff"
          }
          strokeWidth="2"
        />

        <path
          d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z"
          fill={
            dark
              ? "#a78bfa"
              : "#7658ff"
          }
        />
      </g>

      <path
        d="M47 182 C37 171 20 187 47 207 C74 187 57 171 47 182 Z"
        fill={
          dark
            ? "#ef7aa7"
            : "#f29bc2"
        }
        opacity=".9"
      />
    </svg>
  );
}


/* =========================================================
   BOY AI
========================================================= */

function BoyAI({ dark }) {
  return (
    <svg
      className="ai-character-svg"
      viewBox="0 0 260 300"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="130"
        cy="145"
        r="105"
        fill={
          dark
            ? "#1b2850"
            : "#eaf2ff"
        }
      />

      <circle
        cx="54"
        cy="76"
        r="11"
        fill={
          dark
            ? "#3b82f6"
            : "#60a5fa"
        }
        opacity=".5"
      />

      <circle
        cx="199"
        cy="103"
        r="8"
        fill={
          dark
            ? "#8b5cf6"
            : "#a78bfa"
        }
        opacity=".55"
      />

      <path
        d="M111 180 L111 210 C111 220 150 220 150 210 L150 179 Z"
        fill="#b9785e"
      />

      <path
        d="M77 119 C70 69 96 40 132 41 C170 42 194 70 187 123 L176 184 L86 184 Z"
        fill="#1e2944"
      />

      <ellipse
        cx="131"
        cy="130"
        rx="48"
        ry="58"
        fill="#c98c6e"
      />

      <path
        d="M82 113 C80 74 101 50 134 51 C164 52 184 72 180 111 C167 99 160 86 157 72 C143 85 121 93 89 91 Z"
        fill="#18223a"
      />

      <circle
        cx="83"
        cy="133"
        r="8"
        fill="#bd7e62"
      />

      <circle
        cx="179"
        cy="133"
        r="8"
        fill="#bd7e62"
      />

      <ellipse
        cx="112"
        cy="130"
        rx="5"
        ry="6"
        fill="#17213b"
      />

      <ellipse
        cx="150"
        cy="130"
        rx="5"
        ry="6"
        fill="#17213b"
      />

      <circle
        cx="114"
        cy="128"
        r="1.8"
        fill="white"
      />

      <circle
        cx="152"
        cy="128"
        r="1.8"
        fill="white"
      />

      <path
        d="M104 115 Q112 110 120 114"
        fill="none"
        stroke="#342b32"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M143 114 Q151 110 159 115"
        fill="none"
        stroke="#342b32"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M130 129 Q126 140 131 143 Q135 144 138 141"
        fill="none"
        stroke="#9b604f"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path
        d="M119 153 Q131 161 143 153"
        fill="none"
        stroke="#814b4d"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M87 274 C88 231 101 204 130 201 C160 204 174 231 175 274 Z"
        fill={
          dark
            ? "#315fbf"
            : "#477ef1"
        }
      />

      <path
        d="M94 274 L101 224 L125 207 L130 230 L135 207 L159 224 L167 274 Z"
        fill={
          dark
            ? "#263f7b"
            : "#3765ca"
        }
      />

      <path
        d="M119 209 L130 231 L141 209 L139 274 L121 274 Z"
        fill="#f8fafc"
        opacity=".96"
      />

      <path
        d="M94 230 Q76 245 69 268"
        fill="none"
        stroke="#c98c6e"
        strokeWidth="17"
        strokeLinecap="round"
      />

      <path
        d="M166 230 Q184 245 191 268"
        fill="none"
        stroke="#c98c6e"
        strokeWidth="17"
        strokeLinecap="round"
      />

      <g transform="translate(196 164)">
        <circle
          cx="0"
          cy="0"
          r="25"
          fill={
            dark
              ? "#202c55"
              : "white"
          }
          stroke={
            dark
              ? "#477ef1"
              : "#cfe0ff"
          }
          strokeWidth="2"
        />

        <path
          d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z"
          fill={
            dark
              ? "#60a5fa"
              : "#477ef1"
          }
        />
      </g>

      <path
        d="M35 226 L56 203 L72 218 L87 198 L108 226 Z"
        fill={
          dark
            ? "#304273"
            : "#cbdcff"
        }
        opacity=".75"
      />
    </svg>
  );
}


/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AI() {
  const outletContext =
    useOutletContext() || {};

  const darkMode = Boolean(
    outletContext.darkMode ??
      outletContext.dark ??
      false
  );


  /* =======================================================
     STATE
  ======================================================= */

  const [messages, setMessages] =
    useState([]);

  const [input, setInput] =
    useState("");

  const [dashboardData, setDashboardData] =
    useState(null);

  const [aiOverview, setAiOverview] =
    useState(null);

  const [transactions, setTransactions] =
    useState([]);

  const [goals, setGoals] =
    useState([]);

  const [currentUser, setCurrentUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [typing, setTyping] =
    useState(false);

  const [error, setError] =
    useState("");

  const chatEndRef =
    useRef(null);


  /* =======================================================
     INITIAL MESSAGE
  ======================================================= */

  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        type: "ai",
        text:
          "Hi! 👋 I'm your Finova AI assistant. I can analyze your financial activity, spending, budgets and goals to give you personalized guidance.",
        time: "Now",
      },
    ]);
  }, []);


  /* =======================================================
     LOAD DATA
  ======================================================= */

  useEffect(() => {
    loadFinancialData();
  }, []);


  const loadFinancialData =
    async () => {
      try {
        setError("");

        if (loading) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const results =
          await Promise.allSettled([
            api.get("/dashboard"),
            api.get("/transactions"),
            api.get("/auth/me"),
            api.get("/goals"),
            getAIOverview(),
          ]);

        const dashboardResponse =
          results[0];

        const transactionResponse =
          results[1];

        const userResponse =
          results[2];

        const goalsResponse =
          results[3];

        const aiOverviewResponse =
          results[4];

        if (aiOverviewResponse.status === "fulfilled") {
          setAiOverview(aiOverviewResponse.value);
        }


        /* ================= DASHBOARD ================= */

        if (
          dashboardResponse.status ===
          "fulfilled"
        ) {
          setDashboardData(
            extractData(
              dashboardResponse.value
            )
          );
        }


        /* ================= USER ================= */

        if (
          userResponse.status ===
          "fulfilled"
        ) {
          const payload =
            userResponse.value?.data;

          const user =
            payload?.user ||
            payload?.data?.user ||
            payload?.data ||
            payload;

          setCurrentUser(
            user || null
          );
        }


        /* ================= TRANSACTIONS ================= */

        let transactionData = [];

        if (
          transactionResponse.status ===
          "fulfilled"
        ) {
          transactionData =
            extractArray(
              transactionResponse.value,
              [
                "transactions",
                "recentTransactions",
                "expenses",
              ]
            );
        }


        if (
          !transactionData.length &&
          dashboardResponse.status ===
            "fulfilled"
        ) {
          const dashboard =
            extractData(
              dashboardResponse.value
            );

          transactionData =
            dashboard?.transactions ||
            dashboard?.recentTransactions ||
            dashboard?.data?.transactions ||
            dashboard?.data?.recentTransactions ||
            [];
        }


        if (
          !Array.isArray(transactionData)
        ) {
          transactionData = [];
        }


        transactionData =
          [...transactionData].sort(
            (a, b) => {
              const dateA =
                new Date(
                  a?.date ||
                    a?.createdAt ||
                    a?.transactionDate ||
                    0
                ).getTime();

              const dateB =
                new Date(
                  b?.date ||
                    b?.createdAt ||
                    b?.transactionDate ||
                    0
                ).getTime();

              return dateB - dateA;
            }
          );


        setTransactions(
          transactionData
        );


        /* ================= GOALS ================= */

        if (
          goalsResponse.status ===
          "fulfilled"
        ) {
          let goalData =
            extractArray(
              goalsResponse.value,
              [
                "goals",
                "savingsGoals",
              ]
            );

          goalData =
            goalData.map((goal) => ({
              ...goal,

              id:
                goal?._id ||
                goal?.id,

              name:
                goal?.name ||
                goal?.title ||
                goal?.goalName ||
                "Financial Goal",

              target: getNumber(
                goal?.target,
                goal?.targetAmount,
                goal?.amount,
                goal?.goalAmount
              ),

              saved: getNumber(
                goal?.saved,
                goal?.savedAmount,
                goal?.currentAmount,
                goal?.amountSaved
              ),

              monthly:
                getNumber(
                  goal?.monthly,
                  goal?.monthlyContribution,
                  goal?.contribution
                ),
            }));

          setGoals(
            goalData
          );
        }

      } catch (err) {
        console.error(
          "Finova AI data error:",
          err
        );

        setError(
          err?.response?.data?.message ||
            "Unable to load your financial data."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };


  /* =======================================================
     FINANCIAL CALCULATIONS
  ======================================================= */

  const financialData =
    useMemo(() => {
      const dashboard =
        dashboardData || {};

      let income =
        getNumber(
          dashboard?.income,
          dashboard?.totalIncome,
          dashboard?.monthlyIncome,
          dashboard?.data?.income,
          dashboard?.data?.totalIncome,
          dashboard?.summary?.income,
          dashboard?.summary?.totalIncome
        );

      let expenses =
        getNumber(
          dashboard?.expenses,
          dashboard?.totalExpenses,
          dashboard?.monthlyExpenses,
          dashboard?.data?.expenses,
          dashboard?.data?.totalExpenses,
          dashboard?.summary?.expenses,
          dashboard?.summary?.totalExpenses
        );

      let balance =
        getNumber(
          dashboard?.balance,
          dashboard?.totalBalance,
          dashboard?.currentBalance,
          dashboard?.data?.balance,
          dashboard?.data?.totalBalance,
          dashboard?.summary?.balance,
          dashboard?.summary?.totalBalance
        );


      if (transactions.length) {
        let calculatedIncome = 0;
        let calculatedExpenses = 0;

        transactions.forEach(
          (transaction) => {
            const amount =
              getTransactionAmount(
                transaction
              );

            if (
              getTransactionType(
                transaction
              ) === "income"
            ) {
              calculatedIncome +=
                amount;
            } else {
              calculatedExpenses +=
                amount;
            }
          }
        );

        if (!income) {
          income =
            calculatedIncome;
        }

        if (!expenses) {
          expenses =
            calculatedExpenses;
        }

        if (!balance) {
          balance =
            income - expenses;
        }
      }


      const totalTarget =
        goals.reduce(
          (sum, goal) =>
            sum +
            getNumber(
              goal.target
            ),
          0
        );


      const totalSaved =
        goals.reduce(
          (sum, goal) =>
            sum +
            getNumber(
              goal.saved
            ),
          0
        );


      const monthlyContribution =
        goals.reduce(
          (sum, goal) =>
            sum +
            getNumber(
              goal.monthly
            ),
          0
        );


      const goalProgress =
        totalTarget
          ? Math.min(
              Math.round(
                (totalSaved /
                  totalTarget) *
                  100
              ),
              100
            )
          : 0;


      const categoryBreakdown =
        calculateCategoryBreakdown(
          transactions
        );


      const topCategory =
        categoryBreakdown[0] ||
        null;


      const savings =
        getNumber(
          dashboard?.savings,
          dashboard?.totalSavings,
          dashboard?.data?.savings,
          dashboard?.data?.totalSavings,
          dashboard?.summary?.savings
        ) ||
        Math.max(
          income - expenses,
          0
        );


      const spendingRate =
        income > 0
          ? Math.round(
              (expenses /
                income) *
                100
            )
          : 0;


      const savingRate =
        income > 0
          ? Math.round(
              (savings /
                income) *
                100
            )
          : 0;


      return {
        income,
        expenses,
        balance,
        savings,
        totalTarget,
        totalSaved,
        monthlyContribution,
        goalProgress,
        categoryBreakdown,
        topCategory,
        spendingRate,
        savingRate,
      };
    }, [
      dashboardData,
      transactions,
      goals,
    ]);


  /* =======================================================
     INSIGHTS
  ======================================================= */

  const insights =
    useMemo(() => {
      const {
        income,
        expenses,
        balance,
        savings,
        goalProgress,
        topCategory,
        spendingRate,
        savingRate,
      } = financialData;

      return [
        {
          icon: TrendingDown,
          type: "spending",
          title:
            "Spending opportunity",
          text: topCategory
            ? `${topCategory.name} is currently your largest expense category at ${formatMoney(
                topCategory.amount
              )}. Reviewing this category could improve your monthly savings.`
            : "Add transactions and Finova AI will identify your biggest spending categories.",
        },

        {
          icon: Target,
          type: "goal",
          title:
            "Goal progress",
          text:
            goals.length
              ? `You're currently ${goalProgress}% toward your overall financial goals.`
              : "Create a financial goal and Finova AI will track your progress.",
        },

        {
          icon: Lightbulb,
          type: "tip",
          title:
            "Smart financial tip",
          text:
            income > 0
              ? `Your spending rate is ${spendingRate}% and your estimated savings rate is ${savingRate}%.`
              : "Add your income and expenses to receive personalized recommendations.",
        },

        {
          icon: Wallet,
          type: "balance",
          title:
            "Financial snapshot",
          text:
            balance !== 0
              ? `Your current calculated balance is ${formatMoney(
                  balance
                )}.`
              : "Your financial balance will appear here once Dashboard data is available.",
        },
      ];
    }, [
      financialData,
      goals.length,
    ]);


  /* =======================================================
     CHAT SCROLL
  ======================================================= */

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [
    messages,
    typing,
  ]);


  /* =======================================================
     LOCAL AI
  ======================================================= */

  const createLocalReply =
    (text) => {
      const lower =
        text.toLowerCase();

      const {
        income,
        expenses,
        balance,
        savings,
        goalProgress,
        totalSaved,
        totalTarget,
        monthlyContribution,
        topCategory,
      } = financialData;


      /* SPENDING */

      if (
        lower.includes("spend") ||
        lower.includes("expense") ||
        lower.includes("money go") ||
        lower.includes("where")
      ) {
        if (!transactions.length) {
          return "I don't have enough transaction data yet. Add some expenses from the Transactions page and I'll analyze your spending.";
        }

        return topCategory
          ? `Your largest expense category is ${topCategory.name} at ${formatMoney(
              topCategory.amount
            )}. Reviewing this category first could help improve your monthly savings.`
          : "Your transaction data is available, but I couldn't identify a clear spending category yet.";
      }


      /* SAVE */

      if (
        lower.includes("save") ||
        lower.includes("saving")
      ) {
        if (
          !income &&
          !expenses
        ) {
          return "Add your income and expenses first. Once Finova has enough data, I can calculate a personalized savings strategy.";
        }

        const possibleSavings =
          Math.max(
            income -
              expenses,
            0
          );

        return `Your tracked income is approximately ${formatMoney(
          income
        )} and your expenses are around ${formatMoney(
          expenses
        )}. That leaves about ${formatMoney(
          possibleSavings
        )} based on the available data.`;
      }


      /* BUDGET */

      if (
        lower.includes("budget") ||
        lower.includes("limit")
      ) {
        if (!income) {
          return "I need your income or budget information to make a useful recommendation.";
        }

        const suggested =
          Math.round(
            income * 0.3
          );

        return `Your tracked income is ${formatMoney(
          income
        )}. As a planning reference, keeping flexible spending around ${formatMoney(
          suggested
        )} or below can leave more room for savings.`;
      }


      /* GOALS */

      if (
        lower.includes("goal") ||
        lower.includes("target") ||
        lower.includes("laptop") ||
        lower.includes("vacation")
      ) {
        if (!goals.length) {
          return "You don't have any active goals available yet. Create a goal from the Goals page and I'll help you plan it.";
        }

        return `You currently have ${goals.length} active goal${
          goals.length === 1
            ? ""
            : "s"
        }, with ${formatMoney(
          totalSaved
        )} saved toward ${formatMoney(
          totalTarget
        )}. Your overall progress is ${goalProgress}%. Your planned monthly contribution is ${formatMoney(
          monthlyContribution
        )}.`;
      }


      /* BALANCE */

      if (
        lower.includes("balance") ||
        lower.includes(
          "financial health"
        ) ||
        lower.includes(
          "financial"
        )
      ) {
        return `Your current financial snapshot is: balance ${formatMoney(
          balance
        )}, expenses ${formatMoney(
          expenses
        )}, and estimated savings ${formatMoney(
          savings
        )}.`;
      }


      return `Your current tracked balance is ${formatMoney(
        balance
      )}, expenses are ${formatMoney(
        expenses
      )}, and savings are approximately ${formatMoney(
        savings
      )}. You can ask me about spending, saving, budget, or goals.`;
    };


  /* =======================================================
     SEND MESSAGE
  ======================================================= */

  const sendMessage =
    async (customText = null) => {
      const text =
        customText ??
        input.trim();

      if (
        !text ||
        typing
      ) {
        return;
      }


      setMessages(
        (prev) => [
          ...prev,
          {
            id: `user-${Date.now()}`,
            type: "user",
            text,
            time: "Now",
          },
        ]
      );

      setInput("");
      setTyping(true);


      try {
        const history = messages
          .slice(-8)
          .filter((item) => item.type === "user" || item.type === "ai")
          .map((item) => ({
            role: item.type === "user" ? "user" : "assistant",
            content: item.text,
          }));

        const payload = await sendAIMessage(text, history);
        const reply = payload?.reply;
        if (!reply) throw new Error("Finova AI returned an empty response.");

        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            type: "ai",
            text: reply,
            time: "Now",
          },
        ]);

      } catch (err) {
        console.error(
          "AI message error:",
          err
        );

        setMessages(
          (prev) => [
            ...prev,
            {
              id: `error-${Date.now()}`,
              type: "ai",
              text:
                err?.response?.data?.message || err?.message || "I couldn't process that request right now. Please try again.",
              time: "Now",
            },
          ]
        );
      } finally {
        setTyping(false);
      }
    };


  /* =======================================================
     QUICK ACTIONS
  ======================================================= */

  const quickActions = [
    {
      icon: PieChart,
      title:
        "Analyze my spending",
      description:
        "Find where my money goes",
    },

    {
      icon: Target,
      title:
        "How can I save more?",
      description:
        "Get personalized saving ideas",
    },

    {
      icon: Wallet,
      title:
        "Review my budget",
      description:
        "Check my monthly limits",
    },

    {
      icon: TrendingUp,
      title:
        "Improve my goals",
      description:
        "Reach goals faster",
    },
  ];


  /* =======================================================
     CLEAR
  ======================================================= */

  const clearChat = () => {
    setMessages([]);
    setInput("");
  };


  /* =======================================================
     USER NAME
  ======================================================= */

  const userName =
    currentUser?.name ||
    currentUser?.fullName ||
    currentUser?.firstName ||
    "there";


  /* =======================================================
     CHARACTER
  ======================================================= */

  const characterTitle =
    darkMode
      ? "Let's make your money smarter."
      : "Your goals are valid! 💜";


  const characterDescription =
    darkMode
      ? "Understand your spending, build better habits, and make smarter financial decisions."
      : "Save, grow, and stay consistent — your financial future starts with small steps.";


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`finova-ai-page ${
        darkMode
          ? "theme-dark"
          : "theme-light"
      }`}
    >

      <style>{`

        /* =====================================================
           FINOVA DASHBOARD DESIGN SYSTEM
        ===================================================== */

        .finova-ai-page {
          --primary: #4b7df5;
          --primary2: #6366f1;
          --purple: #8b5cf6;
          --pink: #ec4899;
          --success: #10b981;
          --danger: #ef4444;

          width: 100%;
          min-height: calc(100vh - 78px);

          box-sizing: border-box;

          padding: 28px;

          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;

          transition:
            background .2s ease,
            color .2s ease;
        }


        /* =====================================================
           LIGHT MODE
        ===================================================== */

        .theme-light {
          --page-bg: #f7f9fd;
          --card: #ffffff;
          --card-soft: #f8faff;
          --border: #e4e9f2;

          --text: #172554;
          --heading: #172554;
          --muted: #64748b;
          --soft: #94a3b8;

          --hover: #f2f5ff;
          --input: #ffffff;

          background:
            #f7f9fd;

          color: var(--text);
        }


        /* =====================================================
           DARK MODE
        ===================================================== */

        .theme-dark {
          --page-bg: #071120;
          --card: #0c1a2d;
          --card-soft: #101f34;
          --border: #1d3048;

          --text: #f8fafc;
          --heading: #f8fafc;
          --muted: #91a4bd;
          --soft: #60728b;

          --hover: #13243b;
          --input: #0c192b;

          background:
            #071120;

          color: var(--text);
        }


        /* =====================================================
           MAIN CONTAINER
        ===================================================== */

        .ai-dashboard-container {
          width: 100%;
          max-width: 1325px;

          margin: 0 auto;
        }


        /* =====================================================
           TOP HEADER
        ===================================================== */

        .ai-dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;

          gap: 20px;

          margin-bottom: 22px;
        }


        .ai-header-left {
          min-width: 0;
        }


        .ai-header-kicker {
          display: flex;
          align-items: center;

          gap: 7px;

          margin-bottom: 7px;

          color: var(--primary);

          font-size: 10px;
          font-weight: 800;

          letter-spacing: .1em;
          text-transform: uppercase;
        }


        .ai-header-kicker svg {
          width: 14px;
          height: 14px;
        }


        .ai-dashboard-title {
          margin: 0;

          font-size: 27px;
          line-height: 1.15;

          font-weight: 800;

          letter-spacing: -.8px;

          color: var(--heading);
        }


        .ai-dashboard-subtitle {
          margin: 6px 0 0;

          color: var(--muted);

          font-size: 12px;
          line-height: 1.5;
        }


        .ai-header-actions {
          display: flex;
          align-items: center;

          gap: 9px;

          flex-shrink: 0;
        }


        .ai-status {
          display: inline-flex;
          align-items: center;

          gap: 7px;

          padding: 8px 12px;

          border:
            1px solid
            rgba(16,185,129,.15);

          border-radius: 10px;

          background:
            rgba(16,185,129,.08);

          color: var(--success);

          font-size: 10px;
          font-weight: 800;
        }


        .ai-status-dot {
          width: 6px;
          height: 6px;

          border-radius: 50%;

          background: var(--success);

          box-shadow:
            0 0 0 4px
            rgba(16,185,129,.08);
        }


        .ai-refresh {
          width: 35px;
          height: 35px;

          display: grid;
          place-items: center;

          border:
            1px solid var(--border);

          border-radius: 10px;

          background: var(--card);

          color: var(--primary);

          cursor: pointer;

          transition: .2s ease;
        }


        .ai-refresh:hover {
          background: var(--hover);

          transform:
            translateY(-1px);
        }


        .ai-refresh:disabled {
          opacity: .55;

          cursor:
            not-allowed;
        }


        .spin {
          animation:
            ai-spin .8s linear infinite;
        }


        @keyframes ai-spin {
          to {
            transform:
              rotate(360deg);
          }
        }


        /* =====================================================
           ERROR
        ===================================================== */

        .ai-error {
          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 15px;

          margin-bottom: 18px;

          padding: 11px 14px;

          border:
            1px solid
            rgba(239,68,68,.18);

          border-radius: 11px;

          background:
            rgba(239,68,68,.07);

          color: var(--danger);

          font-size: 10px;
          font-weight: 600;
        }


        .ai-error button {
          border: 0;

          background: transparent;

          color: var(--danger);

          font-size: 10px;
          font-weight: 800;

          cursor: pointer;
        }


        /* =====================================================
           SUMMARY CARDS
        ===================================================== */

        .ai-summary-grid {
          display: grid;

          grid-template-columns:
            1.25fr
            1fr
            1fr
            1fr;

          gap: 13px;

          margin-bottom: 18px;
        }


        .ai-summary-card {
          position: relative;

          min-height: 105px;

          padding: 16px;

          overflow: hidden;

          border:
            1px solid var(--border);

          border-radius: 15px;

          background: var(--card);

          box-shadow:
            0 5px 18px
            rgba(30,50,100,.035);
        }


        .theme-dark
        .ai-summary-card {
          background:
            linear-gradient(
              145deg,
              #0d1b2e,
              #0d1a2b
            );
        }


        .ai-summary-card::before {
          content: "";

          position: absolute;

          top: 0;
          left: 18px;
          right: 18px;

          height: 2px;

          border-radius:
            0 0 5px 5px;

          background:
            linear-gradient(
              90deg,
              #3d82f6,
              #7658ff,
              #ec4899
            );
        }


        .ai-summary-card.main {
          background:
            linear-gradient(
              135deg,
              rgba(62,126,245,.10),
              var(--card)
            );
        }


        .theme-dark
        .ai-summary-card.main {
          background:
            linear-gradient(
              135deg,
              #0d1d32,
              #101d38
            );
        }


        .summary-top {
          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 10px;

          margin-bottom: 11px;
        }


        .summary-label {
          color: var(--muted);

          font-size: 10px;
          font-weight: 700;
        }


        .summary-icon {
          width: 28px;
          height: 28px;

          display: grid;
          place-items: center;

          border-radius: 9px;

          color: var(--primary);

          background:
            rgba(56,130,246,.10);
        }


        .summary-icon.green {
          color: var(--success);

          background:
            rgba(16,185,129,.10);
        }


        .summary-icon.red {
          color: var(--danger);

          background:
            rgba(239,68,68,.10);
        }


        .summary-icon.purple {
          color: var(--purple);

          background:
            rgba(139,92,246,.10);
        }


        .summary-icon svg {
          width: 14px;
          height: 14px;
        }


        .summary-value {
          color: var(--heading);

          font-size: 21px;
          font-weight: 800;

          letter-spacing: -.4px;
        }


        .summary-note {
          margin-top: 4px;

          color: var(--muted);

          font-size: 9px;
          font-weight: 600;
        }


        .summary-note.green {
          color: var(--success);
        }


        .summary-note.blue {
          color: var(--primary);
        }


        .summary-note.red {
          color: var(--danger);
        }


        /* =====================================================
           MAIN GRID
        ===================================================== */

        .ai-main-grid {
          display: grid;

          grid-template-columns:
            minmax(0, 1.58fr)
            minmax(315px, .82fr);

          gap: 18px;

          align-items: stretch;
        }


        /* =====================================================
           CHAT CARD
        ===================================================== */

        .ai-chat-card {
          min-width: 0;
          min-height: 575px;

          display: flex;
          flex-direction: column;

          overflow: hidden;

          border:
            1px solid var(--border);

          border-radius: 17px;

          background: var(--card);

          box-shadow:
            0 6px 22px
            rgba(30,50,100,.035);
        }


        .chat-header {
          min-height: 64px;

          padding: 12px 16px;

          display: flex;
          align-items: center;
          justify-content: space-between;

          border-bottom:
            1px solid var(--border);
        }


        .chat-profile {
          display: flex;
          align-items: center;

          gap: 10px;
        }


        .chat-avatar {
          position: relative;

          width: 37px;
          height: 37px;

          display: grid;
          place-items: center;

          border-radius: 11px;

          color: white;

          background:
            linear-gradient(
              135deg,
              #3b82f6,
              #6366f1
            );

          box-shadow:
            0 6px 15px
            rgba(63,111,240,.20);
        }


        .chat-avatar svg {
          width: 18px;
          height: 18px;
        }


        .chat-avatar-online {
          position: absolute;

          right: -2px;
          bottom: -2px;

          width: 9px;
          height: 9px;

          border:
            2px solid var(--card);

          border-radius: 50%;

          background: #18c997;
        }


        .chat-name {
          color: var(--heading);

          font-size: 12px;
          font-weight: 800;
        }


        .chat-status {
          margin-top: 2px;

          color: var(--muted);

          font-size: 9px;
        }


        .clear-chat {
          width: 32px;
          height: 32px;

          display: grid;
          place-items: center;

          border:
            1px solid var(--border);

          border-radius: 9px;

          background: transparent;

          color: var(--muted);

          cursor: pointer;

          transition: .2s ease;
        }


        .clear-chat:hover {
          color: var(--text);

          background: var(--hover);
        }


        .clear-chat svg {
          width: 14px;
          height: 14px;
        }


        /* =====================================================
           MESSAGES
        ===================================================== */

        .chat-messages {
          flex: 1;

          min-height: 405px;

          padding: 20px;

          overflow-y: auto;

          background:
            radial-gradient(
              circle at 90% 5%,
              rgba(100,90,240,.055),
              transparent 25%
            ),
            var(--card);
        }


        .message-row {
          display: flex;

          margin-bottom: 17px;
        }


        .message-row.ai {
          justify-content:
            flex-start;
        }


        .message-row.user {
          justify-content:
            flex-end;
        }


        .message-content {
          display: flex;
          align-items: flex-end;

          gap: 8px;

          max-width: 78%;
        }


        .message-row.user
        .message-content {
          flex-direction:
            row-reverse;
        }


        .message-mini-avatar {
          flex:
            0 0 28px;

          width: 28px;
          height: 28px;

          display: grid;
          place-items: center;

          border-radius: 9px;

          color: white;

          background:
            linear-gradient(
              135deg,
              #3b82f6,
              #6366f1
            );
        }


        .message-mini-avatar svg {
          width: 13px;
          height: 13px;
        }


        .message-box {
          min-width: 0;
        }


        .message-bubble {
          padding: 10px 13px;

          border:
            1px solid var(--border);

          border-radius:
            13px 13px 13px 4px;

          background: var(--hover);

          color: var(--text);

          font-size: 11px;
          line-height: 1.6;
        }


        /* =====================================================
           AI MARKDOWN FORMATTING
        ===================================================== */

        .message-markdown {
          min-width: 0;
          overflow-wrap: anywhere;
          line-height: 1.7;
        }

        .message-markdown > :first-child {
          margin-top: 0;
        }

        .message-markdown > :last-child {
          margin-bottom: 0;
        }

        .message-markdown p {
          margin: 7px 0;
        }

        .message-markdown h1,
        .message-markdown h2,
        .message-markdown h3,
        .message-markdown h4 {
          margin: 13px 0 7px;
          color: var(--heading);
          font-weight: 800;
          line-height: 1.35;
        }

        .message-markdown h1 { font-size: 1.25em; }
        .message-markdown h2 { font-size: 1.15em; }
        .message-markdown h3,
        .message-markdown h4 { font-size: 1.05em; }

        .message-markdown strong {
          color: var(--heading);
          font-weight: 800;
        }

        .message-markdown ul,
        .message-markdown ol {
          margin: 7px 0;
          padding-left: 22px;
        }

        .message-markdown li {
          margin: 4px 0;
          padding-left: 2px;
        }

        .message-markdown blockquote {
          margin: 9px 0;
          padding: 7px 11px;
          border-left: 3px solid var(--primary);
          background: rgba(75,125,245,.07);
          border-radius: 0 7px 7px 0;
        }

        .message-markdown code {
          padding: 2px 5px;
          border-radius: 5px;
          background: rgba(100,116,139,.13);
          font-family: Consolas, monospace;
          font-size: .92em;
        }

        .message-markdown pre {
          max-width: 100%;
          overflow-x: auto;
          padding: 10px;
          border-radius: 8px;
          background: rgba(100,116,139,.13);
        }

        .message-markdown pre code {
          padding: 0;
          background: transparent;
        }

        .message-markdown .markdown-table-wrap {
          width: 100%;
          margin: 10px 0;
          overflow-x: auto;
        }

        .message-markdown table {
          width: 100%;
          min-width: 300px;
          border-collapse: collapse;
          font-size: .95em;
        }

        .message-markdown th,
        .message-markdown td {
          padding: 7px 9px;
          border: 1px solid var(--border);
          text-align: left;
          vertical-align: top;
        }

        .message-markdown th {
          color: var(--heading);
          background: rgba(75,125,245,.10);
          font-weight: 800;
        }

        .message-markdown a {
          color: var(--primary);
          text-decoration: underline;
        }

        .message-markdown hr {
          margin: 12px 0;
          border: 0;
          border-top: 1px solid var(--border);
        }


        .message-row.user
        .message-bubble {
          border-color:
            transparent;

          border-radius:
            13px 13px 4px 13px;

          color: white;

          background:
            linear-gradient(
              135deg,
              #3d82f5,
              #6759ed
            );
        }


        .message-time {
          margin-top: 4px;

          color: var(--soft);

          font-size: 8px;
        }


        .message-row.user
        .message-time {
          text-align: right;
        }


        /* =====================================================
           TYPING
        ===================================================== */

        .typing-row {
          display: flex;

          align-items: flex-end;

          gap: 8px;

          margin-bottom: 15px;
        }


        .typing-bubble {
          display: flex;
          align-items: center;

          gap: 4px;

          padding: 11px 14px;

          border:
            1px solid var(--border);

          border-radius:
            13px 13px 13px 4px;

          background: var(--hover);
        }


        .typing-dot {
          width: 5px;
          height: 5px;

          border-radius: 50%;

          background: var(--muted);

          animation:
            typing-dot 1s infinite;
        }


        .typing-dot:nth-child(2) {
          animation-delay:
            .15s;
        }


        .typing-dot:nth-child(3) {
          animation-delay:
            .3s;
        }


        @keyframes typing-dot {
          0%, 60%, 100% {
            transform:
              translateY(0);

            opacity: .35;
          }

          30% {
            transform:
              translateY(-4px);

            opacity: 1;
          }
        }


        /* =====================================================
           INPUT
        ===================================================== */

        .chat-input-area {
          padding: 12px 14px 14px;

          border-top:
            1px solid var(--border);

          background: var(--card);
        }


        .chat-input-box {
          min-height: 46px;

          padding:
            5px
            6px
            5px
            13px;

          display: flex;
          align-items: center;

          gap: 8px;

          border:
            1px solid var(--border);

          border-radius: 12px;

          background: var(--input);

          transition: .2s ease;
        }


        .chat-input-box:focus-within {
          border-color:
            rgba(75,125,245,.65);

          box-shadow:
            0 0 0 3px
            rgba(75,125,245,.07);
        }


        .chat-input {
          flex: 1;

          min-width: 0;

          border: 0;
          outline: 0;

          background: transparent;

          color: var(--text);

          font-family: inherit;

          font-size: 11px;
        }


        .chat-input::placeholder {
          color: var(--soft);
        }


        .send-button {
          flex:
            0 0 auto;

          width: 35px;
          height: 35px;

          display: grid;
          place-items: center;

          border: 0;

          border-radius: 10px;

          color: white;

          background:
            linear-gradient(
              135deg,
              #3b82f6,
              #6857ee
            );

          cursor: pointer;

          transition: .2s ease;
        }


        .send-button:hover {
          transform:
            translateY(-1px);

          box-shadow:
            0 5px 12px
            rgba(70,100,220,.22);
        }


        .send-button:disabled {
          opacity: .45;

          cursor:
            not-allowed;

          transform: none;
        }


        .send-button svg {
          width: 14px;
          height: 14px;
        }


        .input-helper {
          margin: 6px 2px 0;

          color: var(--soft);

          font-size: 8px;
        }


        /* =====================================================
           RIGHT SIDE
        ===================================================== */

        .ai-right-column {
          min-width: 0;

          display: flex;
          flex-direction: column;

          gap: 14px;
        }


        /* =====================================================
           CHARACTER CARD
        ===================================================== */

        .character-card {
          position: relative;

          min-height: 260px;

          overflow: hidden;

          border:
            1px solid var(--border);

          border-radius: 17px;

          background:
            radial-gradient(
              circle at 90% 10%,
              rgba(112,88,245,.14),
              transparent 30%
            ),
            var(--card);

          box-shadow:
            0 6px 22px
            rgba(30,50,100,.035);
        }


        .theme-dark
        .character-card {
          background:
            radial-gradient(
              circle at 90% 10%,
              rgba(93,76,210,.27),
              transparent 32%
            ),
            linear-gradient(
              145deg,
              #0e1b31,
              #171735
            );
        }


        .character-orbit {
          position: absolute;

          width: 165px;
          height: 165px;

          right: -65px;
          top: -58px;

          border:
            1px solid
            rgba(123,92,246,.18);

          border-radius: 50%;
        }


        .character-orbit::before {
          content: "";

          position: absolute;

          inset: 19px;

          border:
            1px solid
            rgba(123,92,246,.12);

          border-radius: 50%;
        }


        .character-image {
          position: absolute;

          right: -3px;
          top: -17px;

          width: 225px;
          height: 260px;

          z-index: 2;

          pointer-events: none;
        }


        .ai-character-svg {
          width: 100%;
          height: 100%;
        }


        .character-gradient {
          position: absolute;

          left: 0;
          right: 0;
          bottom: 0;

          height: 46%;

          z-index: 3;

          background:
            linear-gradient(
              to top,
              var(--card),
              transparent
            );
        }


        .theme-dark
        .character-gradient {
          background:
            linear-gradient(
              to top,
              #171735,
              transparent
            );
        }


        .character-content {
          position: absolute;

          left: 18px;
          right: 18px;
          bottom: 17px;

          z-index: 5;
        }


        .character-label {
          display: inline-flex;

          padding: 4px 7px;

          border-radius: 5px;

          color: #6d57d9;

          background:
            rgba(113,91,230,.10);

          font-size: 8px;
          font-weight: 800;

          letter-spacing: .07em;
          text-transform: uppercase;
        }


        .theme-dark
        .character-label {
          color: #a99aff;

          background:
            rgba(139,92,246,.15);
        }


        .character-title {
          max-width: 285px;

          margin: 6px 0 4px;

          color: var(--heading);

          font-size: 18px;
          line-height: 1.22;

          font-weight: 800;

          letter-spacing: -.3px;
        }


        .character-description {
          max-width: 275px;

          margin: 0;

          color: var(--muted);

          font-size: 9px;
          line-height: 1.5;
        }


        /* =====================================================
           QUICK ACTIONS
        ===================================================== */

        .quick-section {
          padding: 0;
        }


        .section-top {
          display: flex;
          align-items: center;
          justify-content: space-between;

          margin-bottom: 8px;
        }


        .section-title {
          margin: 0;

          color: var(--heading);

          font-size: 12px;
          font-weight: 800;
        }


        .section-subtitle {
          color: var(--soft);

          font-size: 8px;
        }


        .quick-grid {
          display: grid;

          grid-template-columns:
            repeat(2, minmax(0, 1fr));

          gap: 8px;
        }


        .quick-card {
          min-width: 0;

          padding: 11px;

          border:
            1px solid var(--border);

          border-radius: 12px;

          background: var(--card);

          cursor: pointer;

          text-align: left;

          transition:
            transform .2s ease,
            border-color .2s ease,
            background .2s ease;
        }


        .quick-card:hover {
          transform:
            translateY(-2px);

          border-color:
            rgba(75,125,245,.35);

          background:
            var(--hover);
        }


        .quick-icon {
          width: 28px;
          height: 28px;

          display: grid;
          place-items: center;

          margin-bottom: 7px;

          border-radius: 8px;

          color: var(--primary);

          background:
            rgba(75,125,245,.09);
        }


        .quick-icon svg {
          width: 14px;
          height: 14px;
        }


        .quick-title {
          margin: 0;

          color: var(--heading);

          font-size: 9px;
          font-weight: 800;

          line-height: 1.35;
        }


        .quick-description {
          margin: 3px 0 0;

          color: var(--muted);

          font-size: 7.5px;

          line-height: 1.4;
        }


        /* =====================================================
           SNAPSHOT
        ===================================================== */

        .snapshot-card {
          padding: 13px;

          border:
            1px solid var(--border);

          border-radius: 14px;

          background: var(--card);
        }


        .snapshot-title {
          display: flex;
          align-items: center;

          gap: 7px;

          margin-bottom: 9px;

          color: var(--heading);

          font-size: 11px;
          font-weight: 800;
        }


        .snapshot-title-icon {
          width: 26px;
          height: 26px;

          display: grid;
          place-items: center;

          border-radius: 8px;

          color: var(--purple);

          background:
            rgba(139,92,246,.09);
        }


        .snapshot-title-icon svg {
          width: 13px;
          height: 13px;
        }


        .snapshot-grid {
          display: grid;

          grid-template-columns:
            repeat(3, 1fr);

          gap: 7px;
        }


        .snapshot-item {
          min-width: 0;

          padding: 9px 8px;

          border:
            1px solid var(--border);

          border-radius: 9px;

          background:
            var(--hover);
        }


        .snapshot-label {
          display: block;

          margin-bottom: 4px;

          color: var(--muted);

          font-size: 7px;
        }


        .snapshot-value {
          color: var(--heading);

          font-size: 10px;
          font-weight: 800;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }


        /* =====================================================
           LOWER SECTION
        ===================================================== */

        .ai-lower-grid {
          display: grid;

          grid-template-columns:
            1.35fr 1fr;

          gap: 18px;

          margin-top: 18px;
        }


        .dashboard-card {
          min-width: 0;

          padding: 16px;

          border:
            1px solid var(--border);

          border-radius: 16px;

          background: var(--card);

          box-shadow:
            0 6px 22px
            rgba(30,50,100,.03);
        }


        .dashboard-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;

          margin-bottom: 13px;
        }


        .dashboard-card-heading {
          display: flex;
          align-items: center;

          gap: 9px;
        }


        .dashboard-card-icon {
          width: 31px;
          height: 31px;

          display: grid;
          place-items: center;

          border-radius: 9px;

          color: var(--primary);

          background:
            rgba(75,125,245,.09);
        }


        .dashboard-card-icon svg {
          width: 14px;
          height: 14px;
        }


        .dashboard-card-title {
          margin: 0;

          color: var(--heading);

          font-size: 12px;
          font-weight: 800;
        }


        .dashboard-card-description {
          margin: 3px 0 0;

          color: var(--muted);

          font-size: 8px;
        }


        /* =====================================================
           INSIGHTS
        ===================================================== */

        .insight-list {
          display: grid;

          gap: 7px;
        }


        .insight {
          display: flex;
          align-items: flex-start;

          gap: 9px;

          padding: 9px;

          border:
            1px solid var(--border);

          border-radius: 10px;

          background:
            var(--hover);
        }


        .insight-icon {
          flex:
            0 0 28px;

          width: 28px;
          height: 28px;

          display: grid;
          place-items: center;

          border-radius: 8px;
        }


        .insight-icon svg {
          width: 13px;
          height: 13px;
        }


        .insight.spending
        .insight-icon {
          color: var(--success);

          background:
            rgba(16,185,129,.09);
        }


        .insight.goal
        .insight-icon {
          color: var(--primary);

          background:
            rgba(75,125,245,.09);
        }


        .insight.tip
        .insight-icon {
          color: #d99b00;

          background:
            rgba(217,155,0,.09);
        }


        .insight.balance
        .insight-icon {
          color: var(--purple);

          background:
            rgba(139,92,246,.09);
        }


        .insight-title {
          margin: 0 0 2px;

          color: var(--heading);

          font-size: 9px;
          font-weight: 800;
        }


        .insight-text {
          margin: 0;

          color: var(--muted);

          font-size: 8px;

          line-height: 1.5;
        }


        /* =====================================================
           ACTION PANEL
        ===================================================== */

        .action-list {
          display: grid;

          gap: 7px;
        }


        .action-row {
          width: 100%;

          display: flex;
          align-items: center;

          gap: 9px;

          padding: 10px;

          border:
            1px solid var(--border);

          border-radius: 10px;

          background:
            var(--hover);

          color: var(--text);

          cursor: pointer;

          text-align: left;

          transition: .2s ease;
        }


        .action-row:hover {
          border-color:
            rgba(75,125,245,.35);

          transform:
            translateX(2px);
        }


        .action-row-icon {
          width: 29px;
          height: 29px;

          display: grid;
          place-items: center;

          border-radius: 8px;

          color: var(--primary);

          background:
            var(--card);
        }


        .action-row-icon svg {
          width: 13px;
          height: 13px;
        }


        .action-row-content {
          flex: 1;

          min-width: 0;
        }


        .action-row-title {
          margin: 0;

          color: var(--heading);

          font-size: 9px;
          font-weight: 800;
        }


        .action-row-text {
          margin: 2px 0 0;

          color: var(--muted);

          font-size: 7.5px;
        }


        .action-row-arrow {
          color: var(--soft);
        }


        .action-row-arrow svg {
          width: 12px;
          height: 12px;
        }


        /* =====================================================
           BOTTOM BANNER
        ===================================================== */

        .ai-banner {
          position: relative;

          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 18px;

          margin-top: 18px;

          padding: 14px 16px;

          overflow: hidden;

          border:
            1px solid
            rgba(99,102,241,.20);

          border-radius: 14px;

          background:
            linear-gradient(
              135deg,
              rgba(74,124,245,.08),
              rgba(139,92,246,.08),
              var(--card)
            );
        }


        .ai-banner::after {
          content: "";

          position: absolute;

          width: 150px;
          height: 150px;

          right: -70px;
          top: -100px;

          border:
            1px solid
            rgba(139,92,246,.12);

          border-radius: 50%;
        }


        .banner-left {
          display: flex;
          align-items: center;

          gap: 10px;

          min-width: 0;
        }


        .banner-icon {
          flex:
            0 0 34px;

          width: 34px;
          height: 34px;

          display: grid;
          place-items: center;

          border-radius: 10px;

          color: white;

          background:
            linear-gradient(
              135deg,
              #3b82f6,
              #8b5cf6
            );
        }


        .banner-icon svg {
          width: 15px;
          height: 15px;
        }


        .banner-title {
          margin: 0;

          color: var(--heading);

          font-size: 10px;
          font-weight: 800;
        }


        .banner-text {
          margin: 3px 0 0;

          color: var(--muted);

          font-size: 8px;
        }


        .banner-button {
          position: relative;

          z-index: 2;

          display: inline-flex;
          align-items: center;

          gap: 6px;

          flex-shrink: 0;

          padding: 8px 11px;

          border: 0;

          border-radius: 8px;

          color: white;

          background:
            linear-gradient(
              135deg,
              #3b82f6,
              #6857ee
            );

          font-size: 8px;
          font-weight: 800;

          cursor: pointer;
        }


        .banner-button svg {
          width: 11px;
          height: 11px;
        }


        /* =====================================================
           LOADING SCREEN
        ===================================================== */

        .ai-loading-screen {
          min-height: 430px;

          display: grid;
          place-items: center;

          border:
            1px solid var(--border);

          border-radius: 17px;

          background: var(--card);
        }


        .ai-loading-content {
          text-align: center;
        }


        .loading-logo {
          width: 46px;
          height: 46px;

          display: grid;
          place-items: center;

          margin: 0 auto 11px;

          border-radius: 14px;

          color: white;

          background:
            linear-gradient(
              135deg,
              #3b82f6,
              #6857ee
            );
        }


        .loading-logo svg {
          width: 20px;
          height: 20px;
        }


        .loading-title {
          margin: 0;

          color: var(--heading);

          font-size: 13px;
          font-weight: 800;
        }


        .loading-text {
          margin: 5px 0 0;

          color: var(--muted);

          font-size: 9px;
        }


        /* =====================================================
           RESPONSIVE
        ===================================================== */

        @media (max-width: 1200px) {

          .ai-summary-grid {
            grid-template-columns:
              repeat(2, 1fr);
          }

          .ai-main-grid {
            grid-template-columns:
              1fr;
          }

          .ai-right-column {
            display: grid;

            grid-template-columns:
              1fr 1fr;

            align-items: start;
          }

          .snapshot-card {
            grid-column:
              1 / -1;
          }

        }


        @media (max-width: 850px) {

          .finova-ai-page {
            padding: 20px;
          }

          .ai-dashboard-header {
            align-items:
              flex-start;

            flex-direction:
              column;
          }

          .ai-header-actions {
            width: 100%;

            justify-content:
              flex-start;
          }

          .ai-right-column {
            display: flex;
          }

          .ai-lower-grid {
            grid-template-columns:
              1fr;
          }

          .ai-banner {
            align-items:
              flex-start;

            flex-direction:
              column;
          }

          .banner-button {
            width: 100%;

            justify-content:
              center;
          }

        }


        @media (max-width: 600px) {

          .finova-ai-page {
            padding: 15px;
          }

          .ai-summary-grid {
            grid-template-columns:
              1fr 1fr;

            gap: 9px;
          }

          .ai-summary-card {
            min-height:
              95px;

            padding: 12px;
          }

          .summary-value {
            font-size: 17px;
          }

          .ai-dashboard-title {
            font-size: 23px;
          }

          .ai-chat-card {
            min-height:
              560px;
          }

          .chat-messages {
            min-height:
              380px;

            padding: 15px;
          }

          .message-content {
            max-width:
              90%;
          }

          .quick-grid {
            grid-template-columns:
              1fr;
          }

          .snapshot-grid {
            grid-template-columns:
              1fr;
          }

          .character-card {
            min-height:
              290px;
          }

          .character-image {
            width:
              230px;

            right:
              -4px;
          }

        }


        @media (max-width: 420px) {

          .ai-summary-grid {
            grid-template-columns:
              1fr;
          }

          .ai-status {
            display: none;
          }

          .ai-dashboard-title {
            font-size: 21px;
          }

        }

      
        /* =========================================================
           FINAL DASHBOARD-MATCH OVERRIDES
           These rules intentionally make the AI page use the same
           spacing, sizing, gradients and visual hierarchy as the
           Finova Dashboard shown in the reference.
           ========================================================= */

        .finova-ai-page {
          padding: 30px 32px 34px !important;
          background:
            radial-gradient(
              circle at 76% 0%,
              rgba(93, 76, 210, .08),
              transparent 26%
            ),
            #071120 !important;
        }

        .finova-ai-page.theme-light {
          background: #f7f9fd !important;
        }

        .ai-dashboard-container {
          width: 100% !important;
          max-width: 1510px !important;
        }

        .ai-dashboard-header {
          margin-bottom: 20px !important;
          min-height: 88px;
        }

        .ai-header-kicker {
          margin-bottom: 8px !important;
          font-size: 10px !important;
          letter-spacing: .12em !important;
        }

        .ai-dashboard-title {
          font-size: 31px !important;
          font-weight: 850 !important;
          letter-spacing: -1px !important;
        }

        .ai-dashboard-title::first-line {
          color: #f8fafc;
        }

        .ai-dashboard-subtitle {
          margin-top: 8px !important;
          font-size: 12px !important;
        }

        .ai-header-actions {
          gap: 10px !important;
        }

        .ai-summary-grid {
          grid-template-columns: 1.48fr 1fr 1fr 1fr !important;
          gap: 14px !important;
          margin-bottom: 18px !important;
        }

        .ai-summary-card {
          min-height: 122px !important;
          padding: 18px !important;
          border-radius: 17px !important;
          border-color: #1d3550 !important;
          box-shadow:
            0 8px 24px rgba(0,0,0,.08),
            inset 0 1px 0 rgba(255,255,255,.015) !important;
        }

        .theme-dark .ai-summary-card.main {
          background:
            linear-gradient(
              135deg,
              rgba(52, 112, 220, .16),
              rgba(16, 31, 56, .98)
            ) !important;
        }

        .theme-dark .ai-summary-card:nth-child(2) {
          background:
            linear-gradient(
              135deg,
              rgba(16, 185, 129, .12),
              #0d2630
            ) !important;
        }

        .theme-dark .ai-summary-card:nth-child(3) {
          background:
            linear-gradient(
              135deg,
              rgba(239, 68, 68, .12),
              #281827
            ) !important;
        }

        .theme-dark .ai-summary-card:nth-child(4) {
          background:
            linear-gradient(
              135deg,
              rgba(75, 125, 245, .12),
              #13223d
            ) !important;
        }

        .summary-value {
          font-size: 25px !important;
        }

        .summary-label {
          font-size: 11px !important;
        }

        .summary-note {
          font-size: 9px !important;
          margin-top: 6px !important;
        }

        .ai-main-grid {
          grid-template-columns:
            minmax(0, 1.58fr)
            minmax(360px, .82fr) !important;
          gap: 18px !important;
        }

        .ai-chat-card {
          min-height: 600px !important;
          border-radius: 18px !important;
          border-color: #1d3550 !important;
          box-shadow: 0 8px 25px rgba(0,0,0,.07) !important;
        }

        .chat-header {
          min-height: 68px !important;
          padding: 13px 17px !important;
        }

        .chat-name {
          font-size: 13px !important;
        }

        .chat-status {
          font-size: 9px !important;
        }

        .chat-messages {
          min-height: 430px !important;
          padding: 22px !important;
        }

        .message-content {
          max-width: 76% !important;
        }

        .message-bubble {
          padding: 11px 14px !important;
          font-size: 11px !important;
          line-height: 1.6 !important;
        }

        .chat-input-area {
          padding: 13px 15px 15px !important;
        }

        .chat-input-box {
          min-height: 48px !important;
          border-radius: 13px !important;
        }

        .chat-input {
          font-size: 11px !important;
        }

        .ai-right-column {
          gap: 14px !important;
        }

        .character-card {
          min-height: 300px !important;
          border-radius: 18px !important;
          border-color: #26385c !important;
        }

        .character-image {
          width: 250px !important;
          height: 285px !important;
          right: -3px !important;
          top: -10px !important;
        }

        .character-content {
          left: 20px !important;
          right: 20px !important;
          bottom: 19px !important;
        }

        .character-title {
          font-size: 20px !important;
          max-width: 310px !important;
        }

        .character-description {
          font-size: 9.5px !important;
          max-width: 300px !important;
        }

        .quick-section {
          margin-top: 1px;
        }

        .section-title {
          font-size: 12px !important;
        }

        .quick-grid {
          gap: 9px !important;
        }

        .quick-card {
          min-height: 92px !important;
          padding: 12px !important;
          border-radius: 12px !important;
        }

        .quick-title {
          font-size: 9.5px !important;
        }

        .quick-description {
          font-size: 8px !important;
        }

        .snapshot-card {
          padding: 14px !important;
          border-radius: 14px !important;
        }

        .snapshot-grid {
          gap: 8px !important;
        }

        .snapshot-item {
          padding: 10px 9px !important;
          border-radius: 9px !important;
        }

        .snapshot-value {
          font-size: 10.5px !important;
        }

        .ai-lower-grid {
          margin-top: 18px !important;
          gap: 18px !important;
        }

        .dashboard-card {
          padding: 17px !important;
          border-radius: 17px !important;
          border-color: #1d3550 !important;
        }

        .dashboard-card-title {
          font-size: 12px !important;
        }

        .dashboard-card-description {
          font-size: 8.5px !important;
        }

        .insight {
          padding: 10px !important;
          border-radius: 10px !important;
        }

        .insight-title {
          font-size: 9.5px !important;
        }

        .insight-text {
          font-size: 8.5px !important;
        }

        .action-row {
          padding: 11px !important;
          border-radius: 10px !important;
        }

        .action-row-title {
          font-size: 9.5px !important;
        }

        .action-row-text {
          font-size: 8px !important;
        }

        .ai-banner {
          margin-top: 18px !important;
          padding: 15px 17px !important;
          border-radius: 15px !important;
        }

        .banner-title {
          font-size: 10.5px !important;
        }

        .banner-text {
          font-size: 8.5px !important;
        }

        @media (max-width: 1250px) {
          .ai-summary-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }

          .ai-main-grid {
            grid-template-columns: 1fr !important;
          }

          .ai-right-column {
            display: grid !important;
            grid-template-columns: 1.1fr .9fr !important;
            align-items: start !important;
          }

          .character-card {
            grid-row: span 2;
          }

          .snapshot-card {
            grid-column: 2;
          }
        }

        @media (max-width: 850px) {
          .finova-ai-page {
            padding: 22px 18px 28px !important;
          }

          .ai-dashboard-header {
            align-items: flex-start !important;
            flex-direction: column !important;
          }

          .ai-main-grid {
            grid-template-columns: 1fr !important;
          }

          .ai-right-column {
            display: flex !important;
          }

          .ai-lower-grid {
            grid-template-columns: 1fr !important;
          }

          .character-card {
            grid-row: auto;
          }

          .snapshot-card {
            grid-column: auto;
          }
        }

        @media (max-width: 600px) {
          .finova-ai-page {
            padding: 17px 13px 25px !important;
          }

          .ai-summary-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 9px !important;
          }

          .ai-summary-card {
            min-height: 104px !important;
            padding: 13px !important;
          }

          .summary-value {
            font-size: 18px !important;
          }

          .ai-dashboard-title {
            font-size: 23px !important;
          }

          .ai-chat-card {
            min-height: 560px !important;
          }

          .chat-messages {
            min-height: 390px !important;
            padding: 15px !important;
          }

          .message-content {
            max-width: 90% !important;
          }

          .quick-grid {
            grid-template-columns: 1fr !important;
          }

          .snapshot-grid {
            grid-template-columns: 1fr !important;
          }

          .character-card {
            min-height: 290px !important;
          }
        }

        @media (max-width: 420px) {
          .ai-summary-grid {
            grid-template-columns: 1fr !important;
          }

          .ai-dashboard-title {
            font-size: 21px !important;
          }

          .ai-status {
            display: none !important;
          }
        }

        /* FINAL FIX: theme-aware colors, visible heading and compact header */
        .finova-ai-page {
          width: 100%;
          min-height: calc(100vh - 78px);
          box-sizing: border-box;
          padding: 22px 28px 34px !important;
        }
        .finova-ai-page.theme-light {
          background: radial-gradient(circle at 82% 3%, rgba(139,92,246,.09), transparent 28%), #f7f9fd !important;
          color: #172554 !important;
        }
        .finova-ai-page.theme-dark {
          background: radial-gradient(circle at 82% 3%, rgba(99,102,241,.13), transparent 28%), #071120 !important;
          color: #f8fafc !important;
        }
        .ai-dashboard-container {
          width: 100% !important;
          max-width: 1510px !important;
          margin: 0 auto !important;
        }
        .ai-dashboard-header {
          min-height: 0 !important;
          margin: 0 0 20px !important;
          padding: 0 !important;
          align-items: flex-start !important;
        }
        .ai-header-left { min-width: 0; display: block !important; }
        .ai-dashboard-title {
          display: block !important;
          visibility: visible !important;
          opacity: 1 !important;
          margin: 0 !important;
          color: var(--heading) !important;
          font-size: 30px !important;
          font-weight: 850 !important;
          line-height: 1.2 !important;
          letter-spacing: -1px !important;
        }
        .ai-dashboard-title::first-line { color: inherit !important; }
        .ai-dashboard-subtitle {
          margin: 7px 0 0 !important;
          color: var(--muted) !important;
          font-size: 12px !important;
          line-height: 1.55 !important;
        }

        .theme-light .ai-summary-card,
        .theme-light .ai-chat-card,
        .theme-light .character-card,
        .theme-light .snapshot-card,
        .theme-light .dashboard-card { border-color: #e4e9f2 !important; }

        .theme-light .ai-summary-card {
          background: #fff !important;
          box-shadow: 0 7px 22px rgba(30,50,100,.045) !important;
        }
        .theme-light .ai-summary-card.main {
          background: linear-gradient(135deg, rgba(75,125,245,.10), #fff 75%) !important;
        }
        .theme-light .ai-chat-card,
        .theme-light .snapshot-card,
        .theme-light .dashboard-card {
          background: #fff !important;
          box-shadow: 0 7px 22px rgba(30,50,100,.045) !important;
        }
        .theme-light .chat-header,
        .theme-light .chat-input-area {
          background: #fff !important;
          border-color: #e4e9f2 !important;
        }
        .theme-light .chat-messages {
          background: radial-gradient(circle at 90% 5%, rgba(100,90,240,.045), transparent 28%), #fff !important;
        }
        .theme-light .character-card { background: #fff !important; }
        .theme-light .summary-label,
        .theme-light .chat-status,
        .theme-light .dashboard-card-description,
        .theme-light .snapshot-label { color: #64748b !important; }

        .theme-dark .ai-summary-card,
        .theme-dark .ai-chat-card,
        .theme-dark .character-card,
        .theme-dark .snapshot-card,
        .theme-dark .dashboard-card { border-color: #1d3048 !important; }
        .theme-dark .ai-summary-card { background: #0c1a2d !important; }
        .theme-dark .ai-summary-card.main {
          background: linear-gradient(135deg, rgba(52,112,220,.16), #101d38) !important;
        }
        .theme-dark .ai-chat-card,
        .theme-dark .snapshot-card,
        .theme-dark .dashboard-card { background: #0c1a2d !important; }
        .theme-dark .chat-header,
        .theme-dark .chat-input-area {
          background: #0c1a2d !important;
          border-color: #1d3048 !important;
        }
        .theme-dark .chat-messages {
          background: radial-gradient(circle at 90% 5%, rgba(100,90,240,.08), transparent 28%), #0c1a2d !important;
        }
        .theme-dark .character-card { background: #0c1a2d !important; }
        .theme-dark .ai-dashboard-title { color: #f8fafc !important; }
        .theme-dark .ai-dashboard-subtitle,
        .theme-dark .summary-label,
        .theme-dark .chat-status,
        .theme-dark .dashboard-card-description,
        .theme-dark .snapshot-label { color: #91a4bd !important; }

        .finova-ai-page button { font-family: inherit; }

        @media (max-width: 1250px) {
          .ai-summary-grid { grid-template-columns: repeat(2,minmax(0,1fr)) !important; }
          .ai-main-grid { grid-template-columns: minmax(0,1fr) !important; }
        }
        @media (max-width: 850px) {
          .finova-ai-page { padding: 20px 18px 28px !important; }
          .ai-dashboard-header { flex-direction: column !important; gap: 14px !important; }
          .ai-header-actions { width: 100%; justify-content: flex-start; }
          .ai-main-grid { grid-template-columns: minmax(0,1fr) !important; }
          .ai-right-column { display: flex !important; flex-direction: column !important; }
        }
        @media (max-width: 600px) {
          .finova-ai-page { padding: 17px 13px 25px !important; }
          .ai-dashboard-title { font-size: 23px !important; }
          .ai-summary-grid { grid-template-columns: repeat(2,minmax(0,1fr)) !important; }
          .ai-summary-card { min-width: 0; padding: 12px !important; }
          .summary-value { font-size: 18px !important; }
          .ai-chat-card { min-height: 560px !important; }
          .chat-messages { min-height: 380px !important; padding: 15px !important; }
          .message-content { max-width: 90% !important; }
          .quick-grid,.snapshot-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 420px) {
          .ai-summary-grid { grid-template-columns: 1fr !important; }
          .ai-dashboard-title { font-size: 21px !important; }
          .ai-status { display: none !important; }
        }

      `}</style>


      <div className="ai-dashboard-container">

        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="ai-dashboard-header">

          <div className="ai-header-left">

            <div className="ai-header-kicker">
              <Sparkles />
              Finova Intelligence
            </div>

            <h1 className="ai-dashboard-title">
              Good Morning,{" "}
              {userName}! ✨
            </h1>

            <p className="ai-dashboard-subtitle">
              Your personal AI assistant for
              smarter financial decisions.
            </p>

          </div>


          <div className="ai-header-actions">

            <div className="ai-status">

              <span className="ai-status-dot" />

              AI Online

            </div>


            <button
              className="ai-refresh"
              onClick={
                loadFinancialData
              }
              disabled={
                refreshing
              }
              title="Refresh financial data"
            >
              <RefreshCw
                className={
                  refreshing
                    ? "spin"
                    : ""
                }
              />
            </button>

          </div>

        </div>


        {/* ===================================================
            ERROR
        =================================================== */}

        {error && (
          <div className="ai-error">

            <span>
              {error}
            </span>

            <button
              onClick={
                loadFinancialData
              }
            >
              Retry
            </button>

          </div>
        )}


        {/* ===================================================
            SUMMARY
        =================================================== */}

        <div className="ai-summary-grid">

          {/* BALANCE */}

          <div className="ai-summary-card main">

            <div className="summary-top">

              <span className="summary-label">
                Financial Balance
              </span>

              <div className="summary-icon">
                <Wallet />
              </div>

            </div>

            <div className="summary-value">
              {formatMoney(
                financialData.balance
              )}
            </div>

            <div className="summary-note blue">
              AI analyzed snapshot
            </div>

          </div>


          {/* INCOME */}

          <div className="ai-summary-card">

            <div className="summary-top">

              <span className="summary-label">
                Income
              </span>

              <div className="summary-icon green">
                <TrendingUp />
              </div>

            </div>

            <div className="summary-value">
              {formatMoney(
                financialData.income
              )}
            </div>

            <div className="summary-note green">
              Tracked income
            </div>

          </div>


          {/* EXPENSES */}

          <div className="ai-summary-card">

            <div className="summary-top">

              <span className="summary-label">
                Expenses
              </span>

              <div className="summary-icon red">
                <TrendingDown />
              </div>

            </div>

            <div className="summary-value">
              {formatMoney(
                financialData.expenses
              )}
            </div>

            <div className="summary-note red">
              Tracked spending
            </div>

          </div>


          {/* GOALS */}

          <div className="ai-summary-card">

            <div className="summary-top">

              <span className="summary-label">
                Goal Progress
              </span>

              <div className="summary-icon purple">
                <Target />
              </div>

            </div>

            <div className="summary-value">
              {financialData.goalProgress}%
            </div>

            <div className="summary-note">
              {goals.length} active{" "}
              {goals.length === 1
                ? "goal"
                : "goals"}
            </div>

          </div>

        </div>

        {/* LIVE AI INTELLIGENCE: expense, budget, savings, health, alerts and forecast */}
        {aiOverview && (
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, margin: "18px 0 24px" }}>
            <div className="dashboard-card" style={{ padding: 18, borderRadius: 18, border: "1px solid var(--border)", background: "var(--card)" }}>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 700 }}>FINANCIAL HEALTH</div>
              <div style={{ fontSize: 30, fontWeight: 800, marginTop: 8 }}>{aiOverview.financialHealth?.score ?? "—"}<span style={{ fontSize: 13, color: "var(--muted)" }}>/100</span></div>
              <div style={{ color: "var(--primary)", fontSize: 13 }}>{aiOverview.financialHealth?.label || "Not available"}</div>
            </div>
            <div className="dashboard-card" style={{ padding: 18, borderRadius: 18, border: "1px solid var(--border)", background: "var(--card)" }}>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 700 }}>BUDGET REMAINING</div>
              <div style={{ fontSize: 25, fontWeight: 800, marginTop: 8 }}>{formatMoney(aiOverview.budgetSummary?.remaining || 0)}</div>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>{aiOverview.budgetSummary?.utilization == null ? "Set a budget to track usage" : `${aiOverview.budgetSummary.utilization}% used`}</div>
            </div>
            <div className="dashboard-card" style={{ padding: 18, borderRadius: 18, border: "1px solid var(--border)", background: "var(--card)" }}>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 700 }}>SAVINGS GOAL PROGRESS</div>
              <div style={{ fontSize: 25, fontWeight: 800, marginTop: 8 }}>{aiOverview.savings?.progress ?? 0}%</div>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>{formatMoney(aiOverview.savings?.saved || 0)} saved of {formatMoney(aiOverview.savings?.target || 0)}</div>
            </div>
            <div className="dashboard-card" style={{ padding: 18, borderRadius: 18, border: "1px solid var(--border)", background: "var(--card)" }}>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 700 }}>MONTH-END SPENDING ESTIMATE</div>
              <div style={{ fontSize: 25, fontWeight: 800, marginTop: 8 }}>{formatMoney(aiOverview.forecast?.projectedMonthlySpend || 0)}</div>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>Simple current-spend run rate</div>
            </div>
            <div className="dashboard-card" style={{ padding: 18, borderRadius: 18, border: "1px solid var(--border)", background: "var(--card)", gridColumn: "1 / -1" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, marginBottom: 10 }}><Zap size={17} /> Smart alerts & expense analysis</div>
              {(aiOverview.alerts || []).length ? (aiOverview.alerts || []).map((alert, index) => <div key={`${alert.type}-${index}`} style={{ padding: "8px 10px", marginTop: 6, borderRadius: 10, background: alert.severity === "high" ? "rgba(239,68,68,.09)" : "rgba(245,158,11,.10)", fontSize: 13 }}>{alert.message}</div>) : <div style={{ color: "var(--muted)", fontSize: 13 }}>No budget threshold alerts based on your recorded data.</div>}
              <div style={{ marginTop: 12, color: "var(--muted)", fontSize: 13 }}>Top spending category: <strong style={{ color: "var(--text)" }}>{aiOverview.monthToDate?.highestCategory?.name || "Not enough data"}</strong>{aiOverview.monthToDate?.highestCategory ? ` · ${formatMoney(aiOverview.monthToDate.highestCategory.amount)}` : ""}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 10, marginTop: 12 }}>
                <div style={{ padding: 12, borderRadius: 12, background: "var(--card-soft)" }}><strong>Budget advisor</strong><div style={{ marginTop: 5, fontSize: 12, color: "var(--muted)" }}>{aiOverview.recommendations?.budget}</div></div>
                <div style={{ padding: 12, borderRadius: 12, background: "var(--card-soft)" }}><strong>Savings advisor</strong><div style={{ marginTop: 5, fontSize: 12, color: "var(--muted)" }}>{aiOverview.recommendations?.savings}</div></div>
              </div>
              {(aiOverview.personalizedInsights || []).map((insight, index) => <div key={`insight-${index}`} style={{ marginTop: 7, fontSize: 12, color: "var(--muted)" }}>• {insight}</div>)}
              <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 11 }}>{aiOverview.financialHealth?.methodology}</div>
            </div>
          </section>
        )}

        {/* ===================================================
            MAIN AREA
        =================================================== */}

        <div className="ai-main-grid">

          {/* =================================================
              CHAT
          ================================================= */}

          <div className="ai-chat-card">

            <div className="chat-header">

              <div className="chat-profile">

                <div className="chat-avatar">

                  <Bot />

                  <span className="chat-avatar-online" />

                </div>

                <div>

                  <div className="chat-name">
                    Finova AI
                  </div>

                  <div className="chat-status">
                    Personal financial assistant
                  </div>

                </div>

              </div>


              <button
                className="clear-chat"
                onClick={
                  clearChat
                }
                title="Clear chat"
              >
                <X />
              </button>

            </div>


            {/* MESSAGES */}

            <div className="chat-messages">

              {messages.length === 0 ? (
                <div
                  style={{
                    minHeight:
                      "350px",
                    display:
                      "grid",
                    placeItems:
                      "center",
                    textAlign:
                      "center",
                  }}
                >
                  <div>

                    <div
                      className="loading-logo"
                    >
                      <Bot />
                    </div>

                    <h3
                      className="loading-title"
                    >
                      Start a conversation
                    </h3>

                    <p
                      className="loading-text"
                    >
                      Ask Finova AI anything
                      about your finances.
                    </p>

                  </div>
                </div>
              ) : (
                messages.map(
                  (message) => (
                    <div
                      key={
                        message.id
                      }
                      className={`message-row ${
                        message.type
                      }`}
                    >

                      <div className="message-content">

                        <div className="message-mini-avatar">
                          {message.type ===
                          "ai" ? (
                            <Bot />
                          ) : (
                            <span
                              style={{
                                fontSize:
                                  "10px",
                                fontWeight:
                                  800,
                              }}
                            >
                              S
                            </span>
                          )}
                        </div>


                        <div className="message-box">

                          <div className="message-bubble">
                            {message.type === "ai" ? (
                              <div className="message-markdown">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                  {String(message.text || "")}
                                </ReactMarkdown>
                              </div>
                            ) : (
                              message.text
                            )}
                          </div>

                          <div className="message-time">
                            {message.time}
                          </div>

                        </div>

                      </div>

                    </div>
                  )
                )
              )}


              {typing && (
                <div className="typing-row">

                  <div className="message-mini-avatar">
                    <Bot />
                  </div>

                  <div className="typing-bubble">

                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />

                  </div>

                </div>
              )}

              <div
                ref={
                  chatEndRef
                }
              />

            </div>


            {/* INPUT */}

            <div className="chat-input-area">

              <div className="chat-input-box">

                <input
                  className="chat-input"
                  value={input}
                  onChange={(e) =>
                    setInput(
                      e.target.value
                    )
                  }
                  onKeyDown={(e) => {
                    if (
                      e.key ===
                        "Enter" &&
                      !e.shiftKey
                    ) {
                      e.preventDefault();

                      sendMessage();
                    }
                  }}
                  placeholder="Ask Finova AI about your money..."
                  disabled={
                    typing
                  }
                />


                <button
                  className="send-button"
                  onClick={() =>
                    sendMessage()
                  }
                  disabled={
                    !input.trim() ||
                    typing
                  }
                >
                  <Send />
                </button>

              </div>


              <div className="input-helper">
                Press Enter to send • AI uses your Finova financial data
              </div>

            </div>

          </div>


          {/* =================================================
              RIGHT SIDE
          ================================================= */}

          <div className="ai-right-column">

            {/* CHARACTER */}

            <div className="character-card">

              <div className="character-orbit" />

              <div className="character-image">

                {darkMode ? (
                  <BoyAI
                    dark={true}
                  />
                ) : (
                  <GirlAI
                    dark={false}
                  />
                )}

              </div>


              <div className="character-gradient" />


              <div className="character-content">

                <div className="character-label">
                  Finova AI
                </div>

                <h2 className="character-title">
                  {characterTitle}
                </h2>

                <p className="character-description">
                  {characterDescription}
                </p>

              </div>

            </div>


            {/* QUICK ACTIONS */}

            <div className="quick-section">

              <div className="section-top">

                <h3 className="section-title">
                  Quick Actions
                </h3>

                <span className="section-subtitle">
                  Ask AI
                </span>

              </div>


              <div className="quick-grid">

                {quickActions.map(
                  (
                    action,
                    index
                  ) => {
                    const Icon =
                      action.icon;

                    return (
                      <button
                        key={
                          index
                        }
                        className="quick-card"
                        onClick={() =>
                          sendMessage(
                            action.title
                          )
                        }
                      >

                        <div className="quick-icon">
                          <Icon />
                        </div>

                        <p className="quick-title">
                          {action.title}
                        </p>

                        <p className="quick-description">
                          {
                            action.description
                          }
                        </p>

                      </button>
                    );
                  }
                )}

              </div>

            </div>


            {/* SNAPSHOT */}

            <div className="snapshot-card">

              <div className="snapshot-title">

                <div className="snapshot-title-icon">
                  <Brain />
                </div>

                Financial Snapshot

              </div>


              <div className="snapshot-grid">

                <div className="snapshot-item">

                  <span className="snapshot-label">
                    Savings
                  </span>

                  <div className="snapshot-value">
                    {formatMoney(
                      financialData.savings
                    )}
                  </div>

                </div>


                <div className="snapshot-item">

                  <span className="snapshot-label">
                    Spending
                  </span>

                  <div className="snapshot-value">
                    {financialData.spendingRate}%
                  </div>

                </div>


                <div className="snapshot-item">

                  <span className="snapshot-label">
                    Goals
                  </span>

                  <div className="snapshot-value">
                    {financialData.goalProgress}%
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>


        {/* ===================================================
            LOWER DASHBOARD SECTION
        =================================================== */}

        <div className="ai-lower-grid">

          {/* INSIGHTS */}

          <div className="dashboard-card">

            <div className="dashboard-card-header">

              <div className="dashboard-card-heading">

                <div className="dashboard-card-icon">
                  <Sparkles />
                </div>

                <div>

                  <h2 className="dashboard-card-title">
                    AI Financial Insights
                  </h2>

                  <p className="dashboard-card-description">
                    Personalized observations from your data
                  </p>

                </div>

              </div>

              <Zap
                size={14}
                color={
                  darkMode
                    ? "#a78bfa"
                    : "#7658ff"
                }
              />

            </div>


            <div className="insight-list">

              {insights.map(
                (
                  insight,
                  index
                ) => {
                  const Icon =
                    insight.icon;

                  return (
                    <div
                      key={
                        index
                      }
                      className={`insight ${
                        insight.type
                      }`}
                    >

                      <div className="insight-icon">
                        <Icon />
                      </div>

                      <div>

                        <h3 className="insight-title">
                          {
                            insight.title
                          }
                        </h3>

                        <p className="insight-text">
                          {
                            insight.text
                          }
                        </p>

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          </div>


          {/* AI TOOLS */}

          <div className="dashboard-card">

            <div className="dashboard-card-header">

              <div className="dashboard-card-heading">

                <div className="dashboard-card-icon">
                  <BarChart3 />
                </div>

                <div>

                  <h2 className="dashboard-card-title">
                    AI Tools
                  </h2>

                  <p className="dashboard-card-description">
                    Analyze different areas of your finances
                  </p>

                </div>

              </div>

            </div>


            <div className="action-list">

              <button
                className="action-row"
                onClick={() =>
                  sendMessage(
                    "Analyze my spending"
                  )
                }
              >

                <div className="action-row-icon">
                  <PieChart />
                </div>

                <div className="action-row-content">

                  <p className="action-row-title">
                    Spending Analysis
                  </p>

                  <p className="action-row-text">
                    Find your biggest expense categories
                  </p>

                </div>

                <div className="action-row-arrow">
                  <ChevronRight />
                </div>

              </button>


              <button
                className="action-row"
                onClick={() =>
                  sendMessage(
                    "How can I save more?"
                  )
                }
              >

                <div className="action-row-icon">
                  <TrendingUp />
                </div>

                <div className="action-row-content">

                  <p className="action-row-title">
                    Savings Coach
                  </p>

                  <p className="action-row-text">
                    Find opportunities to save more
                  </p>

                </div>

                <div className="action-row-arrow">
                  <ChevronRight />
                </div>

              </button>


              <button
                className="action-row"
                onClick={() =>
                  sendMessage(
                    "Review my budget"
                  )
                }
              >

                <div className="action-row-icon">
                  <Wallet />
                </div>

                <div className="action-row-content">

                  <p className="action-row-title">
                    Budget Review
                  </p>

                  <p className="action-row-text">
                    Understand your monthly spending
                  </p>

                </div>

                <div className="action-row-arrow">
                  <ChevronRight />
                </div>

              </button>


              <button
                className="action-row"
                onClick={() =>
                  sendMessage(
                    "Improve my goals"
                  )
                }
              >

                <div className="action-row-icon">
                  <Target />
                </div>

                <div className="action-row-content">

                  <p className="action-row-title">
                    Goal Planner
                  </p>

                  <p className="action-row-text">
                    Build a smarter path to your goals
                  </p>

                </div>

                <div className="action-row-arrow">
                  <ChevronRight />
                </div>

              </button>

            </div>

          </div>

        </div>


        {/* ===================================================
            BOTTOM BANNER
        =================================================== */}

        <div className="ai-banner">

          <div className="banner-left">

            <div className="banner-icon">
              <Lightbulb />
            </div>

            <div>

              <h3 className="banner-title">
                Your financial data powers Finova AI
              </h3>

              <p className="banner-text">
                The more transactions, budgets and goals
                you add, the more personalized your insights become.
              </p>

            </div>

          </div>


          <button
            className="banner-button"
            onClick={() =>
              sendMessage(
                "Give me a complete financial overview"
              )
            }
          >
            Get AI Overview
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>    
  );
}