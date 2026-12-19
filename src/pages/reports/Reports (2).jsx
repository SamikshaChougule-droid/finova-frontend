import React, { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  ArrowDownRight,
  TrendingUp,
  PieChart,
  Download,
  BarChart3,
  Sparkles,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  Receipt,
} from "lucide-react";
import { useOutletContext } from "react-router-dom";
import api from "../../api/axios";

const Reports = () => {
  const { darkMode } = useOutletContext();

  const [transactions, setTransactions] = useState([]);
  const [user, setUser] = useState(null);

  const [period, setPeriod] = useState("This Year");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  /* ============================================================
     THEME
  ============================================================ */

  const theme = darkMode ? "dark" : "light";

  /* ============================================================
     LOAD DATABASE DATA
  ============================================================ */

  const loadReports = async () => {
    try {
      setError("");

      if (transactions.length > 0) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const results = await Promise.allSettled([
        api.get("/transactions"),
        api.get("/auth/profile"),
      ]);

      const transactionResponse = results[0];
      const userResponse = results[1];

      /* ========================================================
         TRANSACTIONS
      ======================================================== */

      if (transactionResponse.status === "fulfilled") {
        const payload = transactionResponse.value?.data;

        let data =
          payload?.transactions ||
          payload?.data?.transactions ||
          payload?.data ||
          payload ||
          [];

        if (!Array.isArray(data)) {
          data = [];
        }

        setTransactions(data);
      } else {
        throw new Error(
          transactionResponse.reason?.response?.data?.message ||
            "Unable to load transactions."
        );
      }

      /* ========================================================
         USER PROFILE
      ======================================================== */

      if (userResponse.status === "fulfilled") {
        const payload = userResponse.value?.data;

        const currentUser =
          payload?.user ||
          payload?.data?.user ||
          payload?.data ||
          payload;

        setUser(currentUser || null);
      }
    } catch (err) {
      console.error("Reports loading error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load report data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  /* ============================================================
     HELPERS
  ============================================================ */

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

  const getAmount = (transaction) => {
    return Math.abs(
      getNumber(
        transaction?.amount,
        transaction?.value,
        transaction?.total
      )
    );
  };

  const getType = (transaction) => {
    const type = String(
      transaction?.type ||
        transaction?.transactionType ||
        transaction?.kind ||
        ""
    ).toLowerCase();

    if (
      type === "income" ||
      type === "credit" ||
      type === "deposit" ||
      type === "salary"
    ) {
      return "income";
    }

    return "expense";
  };

  const getCategory = (transaction) => {
    return (
      transaction?.category ||
      transaction?.categoryName ||
      transaction?.type ||
      "Other"
    );
  };

  const getName = (transaction) => {
    return (
      transaction?.description ||
      transaction?.title ||
      transaction?.name ||
      transaction?.merchant ||
      transaction?.category ||
      "Transaction"
    );
  };

  const getDate = (transaction) => {
    const raw =
      transaction?.date ||
      transaction?.transactionDate ||
      transaction?.createdAt ||
      transaction?.created_at;

    if (!raw) return null;

    const date = new Date(raw);

    return Number.isNaN(date.getTime()) ? null : date;
  };

  const formatMoney = (value) => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

  const formatShortMoney = (value) => {
    const amount = Number(value || 0);

    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    }

    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }

    if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}K`;
    }

    return `₹${Math.round(amount)}`;
  };

  /* ============================================================
     PERIOD FILTER
  ============================================================ */

  const filteredTransactions = useMemo(() => {
    const now = new Date();

    return transactions.filter((transaction) => {
      const date = getDate(transaction);

      if (!date) return false;

      if (period === "This Month") {
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      if (period === "Last 6 Months") {
        const sixMonthsAgo = new Date(
          now.getFullYear(),
          now.getMonth() - 5,
          1
        );

        return date >= sixMonthsAgo;
      }

      if (period === "This Year") {
        return date.getFullYear() === now.getFullYear();
      }

      return true;
    });
  }, [transactions, period]);

  /* ============================================================
     INCOME FROM TRANSACTIONS
  ============================================================ */

  const transactionIncome = useMemo(() => {
    return filteredTransactions.reduce((sum, transaction) => {
      if (getType(transaction) === "income") {
        return sum + getAmount(transaction);
      }

      return sum;
    }, 0);
  }, [filteredTransactions]);

  /* ============================================================
     EXPENSES FROM TRANSACTIONS
  ============================================================ */

  const totalExpenses = useMemo(() => {
    return filteredTransactions.reduce((sum, transaction) => {
      if (getType(transaction) === "expense") {
        return sum + getAmount(transaction);
      }

      return sum;
    }, 0);
  }, [filteredTransactions]);

  /* ============================================================
     PROFILE INCOME
  ============================================================ */

  const monthlyIncome = getNumber(
    user?.monthlyIncome,
    user?.income,
    user?.salary
  );

  /* ============================================================
     TOTAL INCOME
     
     Priority:
     1. Real income transactions
     2. Monthly profile income
  ============================================================ */

  const totalIncome = useMemo(() => {
    if (transactionIncome > 0) {
      return transactionIncome;
    }

    if (period === "This Month") {
      return monthlyIncome;
    }

    if (period === "Last 6 Months") {
      return monthlyIncome * 6;
    }

    if (period === "This Year") {
      return monthlyIncome * 12;
    }

    return monthlyIncome;
  }, [
    transactionIncome,
    monthlyIncome,
    period,
  ]);

  /* ============================================================
     SAVINGS
  ============================================================ */

  const totalSavings = Math.max(
    totalIncome - totalExpenses,
    0
  );

  const savingsRate =
    totalIncome > 0
      ? Math.round(
          (totalSavings / totalIncome) * 100
        )
      : 0;

  const expenseRate =
    totalIncome > 0
      ? Math.round(
          (totalExpenses / totalIncome) * 100
        )
      : 0;

  /* ============================================================
     MONTH DATA
  ============================================================ */

  const months = useMemo(() => {
    const now = new Date();

    const result = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      result.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleString("en-IN", {
          month: "short",
        }),
        month: date.getMonth(),
        year: date.getFullYear(),
        income: 0,
        expenses: 0,
      });
    }

    transactions.forEach((transaction) => {
      const date = getDate(transaction);

      if (!date) return;

      const item = result.find(
        (month) =>
          month.month === date.getMonth() &&
          month.year === date.getFullYear()
      );

      if (!item) return;

      const amount = getAmount(transaction);

      if (getType(transaction) === "income") {
        item.income += amount;
      } else {
        item.expenses += amount;
      }
    });

    /* If there are no real income transactions,
       use profile monthly income. */

    result.forEach((month) => {
      if (
        month.income === 0 &&
        monthlyIncome > 0
      ) {
        month.income = monthlyIncome;
      }
    });

    return result;
  }, [transactions, monthlyIncome]);

  /* ============================================================
     CATEGORY BREAKDOWN
  ============================================================ */

  const categoryData = useMemo(() => {
    const map = {};

    filteredTransactions.forEach((transaction) => {
      if (getType(transaction) !== "expense") {
        return;
      }

      const category = getCategory(transaction);

      if (!map[category]) {
        map[category] = 0;
      }

      map[category] += getAmount(transaction);
    });

    const total = Object.values(map).reduce(
      (sum, value) => sum + value,
      0
    );

    return Object.entries(map)
      .map(([name, value]) => ({
        name,
        value,
        percentage:
          total > 0
            ? Math.round((value / total) * 100)
            : 0,
      }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  /* ============================================================
     CHART MAX
  ============================================================ */

  const maxValue = Math.max(
    ...months.flatMap((month) => [
      month.income,
      month.expenses,
    ]),
    1
  );

  /* ============================================================
     PERFORMANCE
  ============================================================ */

  const performance = months.slice(-4).map(
    (month) => ({
      ...month,
      savings:
        month.income - month.expenses,
    })
  );

  /* ============================================================
     AI INSIGHT
  ============================================================ */

  const aiInsight = useMemo(() => {
    if (filteredTransactions.length === 0) {
      return "Add transactions to Finova and your financial activity will automatically appear here for analysis.";
    }

    if (totalIncome <= 0) {
      return "Add your monthly income in your Profile to unlock savings-rate and financial-performance analysis.";
    }

    const highestCategory = categoryData[0];

    if (
      highestCategory &&
      highestCategory.percentage >= 30
    ) {
      return `${highestCategory.name} is your largest spending category at ${highestCategory.percentage}% of recorded expenses. Reviewing this category can help you understand where most of your money is going.`;
    }

    if (savingsRate >= 30) {
      return `Your estimated savings rate is ${savingsRate}%. Your current income and spending pattern leaves room for continued contributions toward your financial goals.`;
    }

    if (expenseRate >= 80) {
      return `Your recorded expenses are around ${expenseRate}% of estimated income. Reviewing flexible spending categories may help create more savings room.`;
    }

    return "Your financial activity is being tracked successfully. Keep adding transactions consistently so Finova can identify stronger month-to-month patterns.";
  }, [
    filteredTransactions,
    totalIncome,
    categoryData,
    savingsRate,
    expenseRate,
  ]);

  /* ============================================================
     EXPORT
  ============================================================ */

  const handleExport = () => {
    try {
      const rows = [
        [
          "Date",
          "Description",
          "Category",
          "Type",
          "Amount",
        ],
        ...filteredTransactions.map(
          (transaction) => [
            getDate(transaction)
              ? getDate(
                  transaction
                ).toLocaleDateString("en-IN")
              : "",
            getName(transaction),
            getCategory(transaction),
            getType(transaction),
            getAmount(transaction),
          ]
        ),
      ];

      const csv = rows
        .map((row) =>
          row
            .map((value) =>
              `"${String(value).replace(
                /"/g,
                '""'
              )}"`
            )
            .join(",")
        )
        .join("\n");

      const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;
      link.download = `finova-report-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);

      alert("Unable to export the report.");
    }
  };

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <div
        className={`reports-page ${
          darkMode
            ? "theme-dark"
            : "theme-light"
        }`}
      >
        <style>{reportStyles}</style>

        <div className="reports-loading">
          <div className="loading-card">
            <div className="loading-spinner" />
            <span>
              Loading your financial reports...
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================
     UI
  ============================================================ */

  return (
    <div
      className={`reports-page ${
        darkMode
          ? "theme-dark"
          : "theme-light"
      }`}
    >
      <style>{reportStyles}</style>

      <div className="reports-container">

        {/* ====================================================
            HEADER
        ==================================================== */}

        <section className="reports-top">

          <div>
            <div className="reports-kicker">
              <Sparkles size={14} />
              FINOVA ANALYTICS
            </div>

            <h1 className="reports-title">
              Reports
            </h1>

            <p className="reports-subtitle">
              Understand your financial performance
              and spending patterns.
            </p>
          </div>

          <div className="reports-actions">

            <select
              className="reports-select"
              value={period}
              onChange={(e) =>
                setPeriod(e.target.value)
              }
            >
              <option>This Year</option>
              <option>This Month</option>
              <option>Last 6 Months</option>
            </select>

            <button
              className="refresh-button"
              onClick={loadReports}
              disabled={refreshing}
              title="Refresh report"
            >
              <RefreshCw
                size={15}
                className={
                  refreshing ? "spin" : ""
                }
              />
            </button>

            <button
              className="reports-export"
              onClick={handleExport}
            >
              <Download size={14} />
              Export
            </button>

          </div>
        </section>

        {/* ====================================================
            ERROR
        ==================================================== */}

        {error && (
          <div className="reports-error">
            <AlertCircle size={16} />

            <div>
              <strong>
                Unable to load some report data
              </strong>

              <span>{error}</span>
            </div>
          </div>
        )}

        {/* ====================================================
            SUMMARY CARDS
        ==================================================== */}

        <section className="reports-summary">

          {/* INCOME */}

          <div className="report-stat">

            <div className="report-stat-top">

              <div className="report-stat-icon income-icon">
                <Wallet size={18} />
              </div>

              <span className="report-change green">
                {transactionIncome > 0
                  ? "Transaction income"
                  : "Profile income"}
              </span>

            </div>

            <div className="report-stat-label">
              Total Income
            </div>

            <div className="report-stat-value">
              {formatMoney(totalIncome)}
            </div>

            <div className="stat-bottom">
              <ArrowUpRight size={12} />
              Financial inflow
            </div>

          </div>

          {/* EXPENSE */}

          <div className="report-stat">

            <div className="report-stat-top">

              <div className="report-stat-icon expense-icon">
                <ArrowDownRight size={18} />
              </div>

              <span className="report-change red">
                {filteredTransactions.filter(
                  (transaction) =>
                    getType(transaction) ===
                    "expense"
                ).length}{" "}
                records
              </span>

            </div>

            <div className="report-stat-label">
              Total Expenses
            </div>

            <div className="report-stat-value">
              {formatMoney(totalExpenses)}
            </div>

            <div className="stat-bottom">
              <Receipt size={12} />
              Recorded spending
            </div>

          </div>

          {/* SAVINGS */}

          <div className="report-stat">

            <div className="report-stat-top">

              <div className="report-stat-icon savings-icon">
                <TrendingUp size={18} />
              </div>

              <span className="report-change green">
                {savingsRate}% rate
              </span>

            </div>

            <div className="report-stat-label">
              Estimated Savings
            </div>

            <div className="report-stat-value">
              {formatMoney(totalSavings)}
            </div>

            <div className="stat-bottom">
              <TrendingUp size={12} />
              Income minus expenses
            </div>

          </div>

          {/* SAVINGS RATE */}

          <div className="report-stat">

            <div className="report-stat-top">

              <div className="report-stat-icon rate-icon">
                <PieChart size={18} />
              </div>

              <span
                className={`report-change ${
                  savingsRate >= 20
                    ? "green"
                    : "orange"
                }`}
              >
                {savingsRate >= 20
                  ? "On track"
                  : "Review"}
              </span>

            </div>

            <div className="report-stat-label">
              Savings Rate
            </div>

            <div className="report-stat-value">
              {savingsRate}%
            </div>

            <div className="stat-bottom">
              <PieChart size={12} />
              Current savings ratio
            </div>

          </div>

        </section>

        {/* ====================================================
            MAIN GRID
        ==================================================== */}

        <section className="reports-main-grid">

          {/* ==================================================
              INCOME VS EXPENSES
          ================================================== */}

          <div className="report-panel">

            <div className="report-panel-header">

              <div>
                <h2 className="report-panel-title">
                  Income vs Expenses
                </h2>

                <p className="report-panel-sub">
                  Monthly financial performance
                </p>
              </div>

              <div className="panel-icon">
                <BarChart3 size={17} />
              </div>

            </div>

            <div className="chart">

              {months.map((month) => (
                <div
                  className="chart-month"
                  key={month.key}
                >

                  <div className="chart-column">

                    <div
                      className="bar income-bar"
                      title={`Income: ${formatMoney(
                        month.income
                      )}`}
                      style={{
                        height:
                          month.income > 0
                            ? `${Math.max(
                                8,
                                (month.income /
                                  maxValue) *
                                  82
                              )}%`
                            : "5%",
                      }}
                    />

                    <div
                      className="bar expense-bar"
                      title={`Expenses: ${formatMoney(
                        month.expenses
                      )}`}
                      style={{
                        height:
                          month.expenses > 0
                            ? `${Math.max(
                                8,
                                (month.expenses /
                                  maxValue) *
                                  82
                              )}%`
                            : "5%",
                      }}
                    />

                  </div>

                  <span className="chart-label">
                    {month.label}
                  </span>

                </div>
              ))}

            </div>

            <div className="chart-legend">

              <div className="legend-item">
                <span className="legend-dot income-dot" />
                Income
              </div>

              <div className="legend-item">
                <span className="legend-dot expense-dot" />
                Expenses
              </div>

            </div>

          </div>

          {/* ==================================================
              CATEGORY
          ================================================== */}

          <div className="report-panel">

            <div className="report-panel-header">

              <div>
                <h2 className="report-panel-title">
                  Expense Breakdown
                </h2>

                <p className="report-panel-sub">
                  Where your money is going
                </p>
              </div>

              <div className="panel-icon">
                <PieChart size={17} />
              </div>

            </div>

            <div className="expense-layout">

              <div
                className={`donut ${
                  categoryData.length === 0
                    ? "donut-empty"
                    : ""
                }`}
                style={
                  categoryData.length > 0
                    ? {
                        background: createDonutGradient(
                          categoryData
                        ),
                      }
                    : undefined
                }
              >

                <div className="donut-inner">

                  <span className="donut-value">
                    {formatShortMoney(
                      totalExpenses
                    )}
                  </span>

                  <span className="donut-text">
                    Total spent
                  </span>

                </div>

              </div>

              <div className="expense-list">

                {categoryData.length === 0 ? (
                  <div className="empty-category">

                    <div className="empty-category-icon">
                      <PieChart size={17} />
                    </div>

                    <strong>
                      No expense data yet
                    </strong>

                    <span>
                      Add transactions to see
                      your category analysis.
                    </span>

                  </div>
                ) : (
                  categoryData
                    .slice(0, 6)
                    .map((category, index) => (
                      <div
                        className="expense-category"
                        key={category.name}
                      >

                        <div className="expense-row-top">

                          <div className="expense-name-wrap">
                            <span
                              className="category-dot"
                              style={{
                                background:
                                  CATEGORY_COLORS[
                                    index %
                                      CATEGORY_COLORS.length
                                  ],
                              }}
                            />

                            <span className="expense-name">
                              {category.name}
                            </span>
                          </div>

                          <span className="expense-value">
                            {formatMoney(
                              category.value
                            )}
                          </span>

                        </div>

                        <div className="expense-track">

                          <div
                            className="expense-fill"
                            style={{
                              width: `${Math.min(
                                category.percentage,
                                100
                              )}%`,
                              background:
                                CATEGORY_COLORS[
                                  index %
                                    CATEGORY_COLORS.length
                                ],
                            }}
                          />

                        </div>

                        <div className="category-percent">
                          {category.percentage}%
                        </div>

                      </div>
                    ))
                )}

              </div>

            </div>

          </div>

        </section>

        {/* ====================================================
            BOTTOM GRID
        ==================================================== */}

        <section className="reports-bottom-grid">

          {/* ==================================================
              SAVINGS PERFORMANCE
          ================================================== */}

          <div className="report-panel">

            <div className="report-panel-header">

              <div>
                <h2 className="report-panel-title">
                  Savings Performance
                </h2>

                <p className="report-panel-sub">
                  Your estimated progress from
                  income and expenses
                </p>
              </div>

              <div className="panel-icon green-icon">
                <TrendingUp size={17} />
              </div>

            </div>

            <div className="savings-highlight">

              <div>

                <div className="savings-big">
                  {formatMoney(totalSavings)}
                </div>

                <p className="savings-description">
                  Estimated remaining amount for
                  the selected period after recorded
                  expenses.
                </p>

              </div>

              <div
                className="savings-circle"
                style={{
                  background: `conic-gradient(
                    var(--primary-2)
                    ${Math.min(
                      Math.max(
                        savingsRate,
                        0
                      ),
                      100
                    )}%,
                    var(--track) 0
                  )`,
                }}
              >

                <div className="savings-circle-inner">
                  {savingsRate}%
                </div>

              </div>

            </div>

            <div className="savings-progress">

              <div className="savings-header">
                <span>
                  Savings rate
                </span>

                <strong>
                  {savingsRate}%
                </strong>
              </div>

              <div className="savings-track">

                <div
                  className="savings-fill"
                  style={{
                    width: `${Math.min(
                      Math.max(
                        savingsRate,
                        0
                      ),
                      100
                    )}%`,
                  }}
                />

              </div>

            </div>

            <div className="insight-panel">

              <div className="insight-title">

                {savingsRate >= 20 ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <Sparkles size={15} />
                )}

                Finova AI Insight

              </div>

              <p className="insight-text">
                {aiInsight}
              </p>

            </div>

          </div>

          {/* ==================================================
              MONTHLY PERFORMANCE
          ================================================== */}

          <div className="report-panel">

            <div className="report-panel-header">

              <div>
                <h2 className="report-panel-title">
                  Monthly Performance
                </h2>

                <p className="report-panel-sub">
                  Income, expenses and estimated
                  savings
                </p>
              </div>

              <div className="panel-icon">
                <CalendarDays size={17} />
              </div>

            </div>

            <div className="performance-list">

              {performance.map((month) => (
                <div
                  className="performance-row"
                  key={month.key}
                >

                  <div className="performance-month-wrap">

                    <div className="performance-month">
                      {month.label}{" "}
                      {month.year}
                    </div>

                    <div className="performance-mini-bar">
                      <span
                        style={{
                          width: `${
                            month.income > 0
                              ? Math.min(
                                  (month.expenses /
                                    month.income) *
                                    100,
                                  100
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>

                  </div>

                  <div className="performance-values">

                    <span className="green">
                      +{formatMoney(
                        month.income
                      )}
                    </span>

                    <span className="red">
                      -{formatMoney(
                        month.expenses
                      )}
                    </span>

                    <span
                      className={
                        month.savings >= 0
                          ? "performance-saving"
                          : "red"
                      }
                    >
                      {formatMoney(
                        month.savings
                      )}
                    </span>

                  </div>

                </div>
              ))}

            </div>

          </div>

        </section>

        {/* ====================================================
            REPORT FOOTER
        ==================================================== */}

        <div className="reports-footer">

          <div className="footer-left">

            <div className="footer-icon">
              <Sparkles size={14} />
            </div>

            <div>
              <strong>
                Finova Financial Intelligence
              </strong>

              <span>
                Reports are calculated from your
                saved transaction and profile data.
              </span>
            </div>

          </div>

          <div className="footer-period">
            {period}
          </div>

        </div>

      </div>
    </div>
  );
};

/* ================================================================
   CATEGORY COLORS
================================================================ */

const CATEGORY_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
];

/* ================================================================
   DONUT GRADIENT
================================================================ */

const createDonutGradient = (categories) => {
  if (!categories.length) {
    return "var(--track)";
  }

  let current = 0;

  const parts = categories
    .slice(0, CATEGORY_COLORS.length)
    .map((category, index) => {
      const start = current;

      current += category.percentage;

      return `${CATEGORY_COLORS[index]} ${start}% ${current}%`;
    });

  if (current < 100) {
    parts.push(
      `#334155 ${current}% 100%`
    );
  }

  return `conic-gradient(${parts.join(",")})`;
};

/* ================================================================
   STYLES
================================================================ */

const reportStyles = `
/* ==============================================================
   PAGE
============================================================== */

.reports-page {
  min-height: calc(100vh - 78px);
  width: 100%;
  padding: 30px;
  box-sizing: border-box;

  font-family:
    Inter,
    ui-sans-serif,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;

  transition:
    background .25s ease,
    color .25s ease;
}

.reports-page.theme-light {
  --page-bg: #f6f8ff;
  --card: #ffffff;
  --card-soft: #fafbff;
  --border: #e5e9f3;
  --border-strong: #d7deeb;

  --text: #17213a;
  --heading: #10182d;
  --muted: #71809b;
  --soft: #9aa6ba;

  --track: #edf1f7;

  --primary: #3882f6;
  --primary-2: #6366f1;
  --purple: #8b5cf6;
  --green: #10b981;
  --red: #ef4444;
  --orange: #f59e0b;

  background: #f6f8ff;
}

.reports-page.theme-dark {
  --page-bg: #081120;
  --card: #0f1b2d;
  --card-soft: #111f34;
  --border: #1d3048;
  --border-strong: #29405e;

  --text: #f8fafc;
  --heading: #ffffff;
  --muted: #94a3b8;
  --soft: #64748b;

  --track: #1c2b40;

  --primary: #60a5fa;
  --primary-2: #818cf8;
  --purple: #a78bfa;
  --green: #34d399;
  --red: #fb7185;
  --orange: #fbbf24;

  background: #081120;
}

.reports-container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

/* ==============================================================
   HEADER
============================================================== */

.reports-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;

  gap: 20px;
  margin-bottom: 22px;
}

.reports-kicker {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  margin-bottom: 6px;

  color: var(--primary-2);

  font-size: 10px;
  font-weight: 850;
  letter-spacing: .02em;
}

.reports-title {
  margin: 0 0 6px;

  color: var(--heading);

  font-size: 29px;
  line-height: 1.1;
  font-weight: 850;

  letter-spacing: -.8px;
}

.reports-subtitle {
  margin: 0;

  color: var(--muted);

  font-size: 11px;
  line-height: 1.5;
}

.reports-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.reports-select,
.reports-export,
.refresh-button {
  height: 40px;

  border-radius: 11px;

  border: 1px solid var(--border);

  background: var(--card);

  color: var(--text);

  font-size: 10px;
  font-weight: 750;

  box-sizing: border-box;
}

.reports-select {
  min-width: 125px;
  padding: 0 12px;

  outline: none;
  cursor: pointer;
}

.reports-select:focus {
  border-color: var(--primary);
}

.reports-export {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  padding: 0 13px;

  cursor: pointer;

  transition: .2s ease;
}

.reports-export:hover {
  border-color: var(--primary);
  transform: translateY(-1px);
}

.refresh-button {
  width: 40px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: var(--muted);

  cursor: pointer;

  transition: .2s ease;
}

.refresh-button:hover {
  color: var(--primary);
  border-color: var(--primary);
}

.refresh-button:disabled {
  opacity: .6;
  cursor: not-allowed;
}

/* ==============================================================
   ERROR
============================================================== */

.reports-error {
  display: flex;
  align-items: flex-start;
  gap: 10px;

  padding: 12px 14px;

  margin-bottom: 15px;

  border-radius: 12px;

  border: 1px solid rgba(239,68,68,.24);

  background: rgba(239,68,68,.06);

  color: var(--red);

  font-size: 10px;
}

.reports-error svg {
  flex-shrink: 0;
  margin-top: 1px;
}

.reports-error div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.reports-error strong {
  font-size: 10px;
}

.reports-error span {
  color: var(--muted);
  font-size: 9px;
}

/* ==============================================================
   SUMMARY
============================================================== */

.reports-summary {
  display: grid;

  grid-template-columns:
    repeat(4, minmax(0, 1fr));

  gap: 13px;

  margin-bottom: 15px;
}

.report-stat {
  position: relative;

  min-height: 145px;

  padding: 18px;

  box-sizing: border-box;

  overflow: hidden;

  border-radius: 17px;

  border: 1px solid var(--border);

  background: var(--card);

  transition:
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}

.report-stat:hover {
  transform: translateY(-2px);

  border-color: var(--border-strong);

  box-shadow:
    0 12px 30px
    rgba(15,23,42,.05);
}

.report-stat::after {
  content: "";

  position: absolute;

  width: 100px;
  height: 100px;

  right: -45px;
  bottom: -48px;

  border-radius: 50%;

  background:
    linear-gradient(
      135deg,
      rgba(56,130,246,.08),
      rgba(139,92,246,.08)
    );
}

.report-stat-top {
  position: relative;
  z-index: 2;

  display: flex;
  justify-content: space-between;
  align-items: center;

  gap: 8px;

  margin-bottom: 20px;
}

.report-stat-icon {
  width: 38px;
  height: 38px;

  border-radius: 11px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: #edf4ff;

  color: var(--primary);
}

.theme-dark .report-stat-icon {
  background: rgba(96,165,250,.12);
}

.income-icon {
  color: var(--primary);
}

.expense-icon {
  color: var(--red);
}

.savings-icon {
  color: var(--green);
}

.rate-icon {
  color: var(--purple);
}

.report-change {
  position: relative;
  z-index: 2;

  max-width: 120px;

  font-size: 8px;
  font-weight: 850;

  text-align: right;
}

.green {
  color: var(--green);
}

.red {
  color: var(--red);
}

.orange {
  color: var(--orange);
}

.report-stat-label {
  position: relative;
  z-index: 2;

  color: var(--muted);

  font-size: 9px;

  margin-bottom: 5px;
}

.report-stat-value {
  position: relative;
  z-index: 2;

  color: var(--heading);

  font-size: 22px;
  line-height: 1.1;

  font-weight: 850;

  letter-spacing: -.5px;
}

.stat-bottom {
  position: relative;
  z-index: 2;

  display: flex;
  align-items: center;
  gap: 5px;

  margin-top: 9px;

  color: var(--soft);

  font-size: 8px;
}

/* ==============================================================
   MAIN GRID
============================================================== */

.reports-main-grid {
  display: grid;

  grid-template-columns:
    minmax(0, 1.55fr)
    minmax(350px, 1fr);

  gap: 15px;

  margin-bottom: 15px;
}

.report-panel {
  min-width: 0;

  padding: 19px;

  box-sizing: border-box;

  border-radius: 18px;

  border: 1px solid var(--border);

  background: var(--card);
}

.report-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

  gap: 15px;

  margin-bottom: 21px;
}

.report-panel-title {
  margin: 0 0 4px;

  color: var(--heading);

  font-size: 13px;
  font-weight: 850;
}

.report-panel-sub {
  margin: 0;

  color: var(--muted);

  font-size: 9px;
}

.panel-icon {
  width: 31px;
  height: 31px;

  border-radius: 9px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: var(--soft);

  background: var(--card-soft);
  border: 1px solid var(--border);
}

.green-icon {
  color: var(--green);
}

/* ==============================================================
   BAR CHART
============================================================== */

.chart {
  height: 245px;

  display: flex;
  align-items: flex-end;

  gap: 10px;

  padding:
    10px 4px 29px;

  border-bottom:
    1px solid var(--border);

  box-sizing: border-box;
}

.chart-month {
  position: relative;

  height: 100%;

  flex: 1;

  min-width: 35px;

  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.chart-column {
  height: 100%;

  display: flex;
  align-items: flex-end;
  justify-content: center;

  gap: 4px;
}

.bar {
  width: 15px;

  min-height: 5px;

  border-radius:
    6px 6px 2px 2px;

  transition:
    height .45s ease;
}

.income-bar {
  background:
    linear-gradient(
      180deg,
      var(--primary),
      var(--primary-2)
    );
}

.expense-bar {
  background:
    #cbd5e1;
}

.theme-dark .expense-bar {
  background:
    #334155;
}

.chart-label {
  position: absolute;

  bottom: -23px;

  color: var(--muted);

  font-size: 8px;
  font-weight: 700;
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: 18px;

  margin-top: 13px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;

  color: var(--muted);

  font-size: 8px;
  font-weight: 650;
}

.legend-dot {
  width: 7px;
  height: 7px;

  border-radius: 50%;
}

.income-dot {
  background: var(--primary-2);
}

.expense-dot {
  background: #cbd5e1;
}

.theme-dark .expense-dot {
  background: #334155;
}

/* ==============================================================
   EXPENSE BREAKDOWN
============================================================== */

.expense-layout {
  display: grid;

  grid-template-columns:
    155px minmax(0, 1fr);

  gap: 18px;

  align-items: center;
}

.donut {
  width: 150px;
  height: 150px;

  flex-shrink: 0;

  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;
}

.donut-empty {
  background: var(--track);
}

.donut-inner {
  width: 96px;
  height: 96px;

  border-radius: 50%;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background: var(--card);

  text-align: center;
}

.donut-value {
  color: var(--heading);

  font-size: 14px;
  font-weight: 850;
}

.donut-text {
  margin-top: 3px;

  color: var(--muted);

  font-size: 7px;
}

.expense-list {
  min-width: 0;

  display: grid;

  gap: 12px;
}

.expense-category {
  min-width: 0;
}

.expense-row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 10px;

  margin-bottom: 5px;
}

.expense-name-wrap {
  display: flex;
  align-items: center;
  gap: 7px;

  min-width: 0;
}

.category-dot {
  width: 7px;
  height: 7px;

  flex-shrink: 0;

  border-radius: 50%;
}

.expense-name {
  overflow: hidden;

  color: var(--muted);

  font-size: 8px;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.expense-value {
  color: var(--heading);

  font-size: 8px;

  font-weight: 800;

  white-space: nowrap;
}

.expense-track {
  height: 5px;

  overflow: hidden;

  border-radius: 20px;

  background: var(--track);
}

.expense-fill {
  height: 100%;

  border-radius: inherit;

  transition:
    width .45s ease;
}

.category-percent {
  margin-top: 3px;

  color: var(--soft);

  font-size: 7px;
}

.empty-category {
  min-height: 130px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 6px;

  color: var(--muted);

  text-align: center;
}

.empty-category-icon {
  width: 32px;
  height: 32px;

  margin-bottom: 3px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 9px;

  color: var(--primary);

  background: var(--card-soft);
  border: 1px solid var(--border);
}

.empty-category strong {
  color: var(--heading);

  font-size: 9px;
}

.empty-category span {
  max-width: 180px;

  font-size: 8px;
  line-height: 1.5;
}

/* ==============================================================
   BOTTOM GRID
============================================================== */

.reports-bottom-grid {
  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, 1fr);

  gap: 15px;
}

/* ==============================================================
   SAVINGS
============================================================== */

.savings-highlight {
  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    auto;

  gap: 15px;

  align-items: center;
}

.savings-big {
  margin-bottom: 4px;

  color: var(--heading);

  font-size: 26px;
  font-weight: 850;

  letter-spacing: -.5px;
}

.savings-description {
  max-width: 410px;

  margin: 0;

  color: var(--muted);

  font-size: 9px;

  line-height: 1.55;
}

.savings-circle {
  width: 84px;
  height: 84px;

  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;
}

.savings-circle-inner {
  width: 65px;
  height: 65px;

  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background: var(--card);

  color: var(--heading);

  font-size: 12px;
  font-weight: 850;
}

.savings-progress {
  margin-top: 19px;
}

.savings-header {
  display: flex;
  justify-content: space-between;

  margin-bottom: 6px;

  color: var(--muted);

  font-size: 8px;
}

.savings-header strong {
  color: var(--heading);
}

.savings-track {
  height: 8px;

  overflow: hidden;

  border-radius: 20px;

  background: var(--track);
}

.savings-fill {
  height: 100%;

  border-radius: inherit;

  background:
    linear-gradient(
      90deg,
      var(--primary),
      var(--purple)
    );

  transition:
    width .5s ease;
}

/* ==============================================================
   AI INSIGHT
============================================================== */

.insight-panel {
  margin-top: 17px;

  padding: 13px;

  border-radius: 13px;

  border: 1px solid
    rgba(139,92,246,.22);

  background:
    linear-gradient(
      135deg,
      rgba(99,102,241,.08),
      rgba(139,92,246,.04)
    );
}

.insight-title {
  display: flex;
  align-items: center;
  gap: 6px;

  margin-bottom: 6px;

  color: var(--heading);

  font-size: 9px;
  font-weight: 850;
}

.insight-title svg {
  color: var(--purple);
}

.insight-text {
  margin: 0;

  color: var(--muted);

  font-size: 8px;

  line-height: 1.6;
}

/* ==============================================================
   MONTHLY PERFORMANCE
============================================================== */

.performance-list {
  display: grid;
}

.performance-row {
  display: flex;
  justify-content: space-between;
  align-items: center;

  gap: 15px;

  padding: 11px 0;

  border-bottom:
    1px solid var(--border);
}

.performance-row:first-child {
  padding-top: 0;
}

.performance-row:last-child {
  border-bottom: 0;
}

.performance-month-wrap {
  min-width: 90px;
}

.performance-month {
  color: var(--muted);

  font-size: 9px;
  font-weight: 700;
}

.performance-mini-bar {
  width: 75px;
  height: 4px;

  margin-top: 5px;

  overflow: hidden;

  border-radius: 20px;

  background: var(--track);
}

.performance-mini-bar span {
  display: block;

  height: 100%;

  border-radius: inherit;

  background:
    linear-gradient(
      90deg,
      var(--primary),
      var(--purple)
    );
}

.performance-values {
  display: flex;
  align-items: center;

  gap: 11px;

  font-size: 8px;
  font-weight: 750;

  text-align: right;
}

/* ==============================================================
   FOOTER
============================================================== */

.reports-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;

  gap: 15px;

  margin-top: 15px;

  padding: 12px 14px;

  border-radius: 13px;

  background: var(--card);

  border: 1px solid var(--border);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 9px;
}

.footer-icon {
  width: 29px;
  height: 29px;

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  border-radius: 8px;

  color: var(--primary);

  background: var(--card-soft);
}

.footer-left div:last-child {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.footer-left strong {
  color: var(--heading);

  font-size: 8px;
}

.footer-left span {
  color: var(--muted);

  font-size: 7px;
}

.footer-period {
  padding: 5px 8px;

  border-radius: 7px;

  color: var(--primary);

  background: rgba(56,130,246,.08);

  font-size: 7px;
  font-weight: 800;
}

/* ==============================================================
   LOADING
============================================================== */

.reports-loading {
  min-height: 500px;

  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-card {
  display: flex;
  flex-direction: column;
  align-items: center;

  gap: 10px;

  color: var(--muted);

  font-size: 10px;
}

.loading-spinner {
  width: 28px;
  height: 28px;

  border-radius: 50%;

  border:
    3px solid var(--track);

  border-top-color:
    var(--primary);

  animation:
    report-spin .8s linear infinite;
}

/* ==============================================================
   ANIMATION
============================================================== */

.spin {
  animation:
    report-spin .8s linear infinite;
}

@keyframes report-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ==============================================================
   RESPONSIVE
============================================================== */

@media (max-width: 1150px) {

  .reports-summary {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .reports-main-grid {
    grid-template-columns: 1fr;
  }

}

@media (max-width: 850px) {

  .reports-page {
    padding: 20px;
  }

  .reports-top {
    align-items: flex-start;

    flex-direction: column;
  }

  .reports-actions {
    width: 100%;
  }

  .reports-select {
    flex: 1;
  }

  .reports-export {
    flex: 1;
  }

  .reports-bottom-grid {
    grid-template-columns: 1fr;
  }

}

@media (max-width: 600px) {

  .reports-page {
    padding: 13px;
  }

  .reports-title {
    font-size: 25px;
  }

  .reports-summary {
    grid-template-columns: 1fr;
  }

  .reports-actions {
    flex-wrap: wrap;
  }

  .reports-select {
    min-width: 100%;
  }

  .reports-export {
    min-width: 0;
  }

  .expense-layout {
    grid-template-columns: 1fr;

    justify-items: center;
  }

  .expense-list {
    width: 100%;
  }

  .chart {
    gap: 5px;
  }

  .bar {
    width: 11px;
  }

  .performance-values {
    flex-direction: column;
    align-items: flex-end;

    gap: 3px;
  }

  .reports-footer {
    align-items: flex-start;

    flex-direction: column;
  }

  .footer-period {
    align-self: flex-start;
  }

}

@media (prefers-reduced-motion: reduce) {

  .reports-page *,
  .reports-page *::before,
  .reports-page *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }

}
`;

export default Reports;