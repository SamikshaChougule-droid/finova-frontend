import {
  Search,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingBag,
  Utensils,
  Zap,
  Film,
  Car,
  Wallet,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Check,
  SlidersHorizontal,
  ChevronDown,
  CalendarDays,
  CreditCard,
  Banknote,
  Smartphone,
  Building2,
  Landmark,
  CircleDollarSign,
  Receipt,
  RefreshCw,
  AlertCircle,
  Loader2,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../api/axios";


/* ============================================================
   CATEGORIES
============================================================ */

const categories = [
  "Food & Dining",
  "Shopping",
  "Bills",
  "Entertainment",
  "Travel",
  "Health",
  "Education",
  "Rent",
  "Subscriptions",
  "Other",
];


/* ============================================================
   PAYMENT METHODS
============================================================ */

const paymentMethods = [
  {
    value: "cash",
    label: "Cash",
    icon: Banknote,
  },
  {
    value: "upi",
    label: "UPI",
    icon: Smartphone,
  },
  {
    value: "card",
    label: "Card",
    icon: CreditCard,
  },
  {
    value: "bank",
    label: "Bank Transfer",
    icon: Building2,
  },
  {
    value: "netbanking",
    label: "Net Banking",
    icon: Landmark,
  },
  {
    value: "other",
    label: "Other",
    icon: CircleDollarSign,
  },
];


/* ============================================================
   CATEGORY ICON
============================================================ */

const getCategoryIcon = (category, type) => {
  if (type === "income") {
    return ArrowDownLeft;
  }

  switch (category) {
    case "Food & Dining":
      return Utensils;

    case "Shopping":
      return ShoppingBag;

    case "Bills":
      return Zap;

    case "Entertainment":
    case "Subscriptions":
      return Film;

    case "Travel":
      return Car;

    case "Health":
      return Receipt;

    case "Education":
      return Wallet;

    case "Rent":
      return Building2;

    default:
      return Wallet;
  }
};


/* ============================================================
   FORMAT CURRENCY
============================================================ */

const formatCurrency = (amount) => {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
};


/* ============================================================
   FORMAT DATE
============================================================ */

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};


/* ============================================================
   FORMAT TIME
============================================================ */

const formatTime = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
};


/* ============================================================
   DATE FOR INPUT
============================================================ */

const getInputDate = (date) => {
  if (!date) {
    const today = new Date();

    return today.toISOString().split("T")[0];
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return new Date().toISOString().split("T")[0];
  }

  const year = parsedDate.getFullYear();

  const month = String(
    parsedDate.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    parsedDate.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};


/* ============================================================
   INITIAL FORM
============================================================ */

const getInitialForm = () => ({
  type: "expense",
  amount: "",
  category: "Food & Dining",
  description: "",
  paymentMethod: "upi",
  date: new Date().toISOString().split("T")[0],
});


/* ============================================================
   TRANSACTIONS PAGE
============================================================ */

function Transactions() {
  const [transactions, setTransactions] = useState([]);

  const [activeTab, setActiveTab] =
    useState("all");

  const [search, setSearch] =
    useState("");

  const [categoryFilter, setCategoryFilter] =
    useState("All Categories");

  const [showModal, setShowModal] =
    useState(false);

  const [editingTransaction, setEditingTransaction] =
    useState(null);

  const [menuId, setMenuId] =
    useState(null);

  // Custom delete confirmation modal.
  // This replaces the browser's native window.confirm popup.
  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [theme, setTheme] =
    useState("dark");


  /* ==========================================================
     THEME DETECTION
  ========================================================== */

  useEffect(() => {
    const detectTheme = () => {
      const html =
        document.documentElement;

      const body =
        document.body;

      const dark =
        html.classList.contains("dark") ||
        html.classList.contains("dark-mode") ||
        html.getAttribute("data-theme") === "dark" ||
        html.getAttribute("data-mode") === "dark" ||
        body.classList.contains("dark") ||
        body.classList.contains("dark-mode") ||
        body.getAttribute("data-theme") === "dark";

      setTheme(dark ? "dark" : "light");
    };

    detectTheme();

    const observer =
      new MutationObserver(() => {
        detectTheme();
      });

    observer.observe(
      document.documentElement,
      {
        attributes: true,
        attributeFilter: [
          "class",
          "data-theme",
          "data-mode",
        ],
      }
    );

    observer.observe(
      document.body,
      {
        attributes: true,
        attributeFilter: [
          "class",
          "data-theme",
          "data-mode",
        ],
      }
    );

    return () => {
      observer.disconnect();
    };
  }, []);


  /* ==========================================================
     GET TRANSACTIONS
  ========================================================== */

  const fetchTransactions = useCallback(
    async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/transactions", {
          params: {
            page: 1,
            limit: 500,
          },
        });

        console.log("========== FINOVA TRANSACTIONS ==========");
        console.log("Status:", response.status);
        console.log("Response:", response.data);

        const payload = response.data;

        let transactionData = [];

        if (Array.isArray(payload?.transactions)) {
          transactionData = payload.transactions;
        } else if (
          Array.isArray(payload?.data?.transactions)
        ) {
          transactionData = payload.data.transactions;
        } else if (Array.isArray(payload?.data)) {
          transactionData = payload.data;
        } else if (Array.isArray(payload)) {
          transactionData = payload;
        }

        transactionData = transactionData.filter(Boolean);

        transactionData.sort((a, b) => {
          const dateA = new Date(
            a?.date ||
              a?.transactionDate ||
              a?.createdAt ||
              0
          ).getTime();

          const dateB = new Date(
            b?.date ||
              b?.transactionDate ||
              b?.createdAt ||
              0
          ).getTime();

          return dateB - dateA;
        });

        console.log(
          "Normalized transactions:",
          transactionData
        );
        console.log(
          "Transaction count:",
          transactionData.length
        );

        setTransactions(transactionData);

        if (
          payload?.success === false &&
          transactionData.length === 0
        ) {
          setError(
            payload?.message ||
              "Backend returned no transactions."
          );
        }
      } catch (err) {
        console.error(
          "========== FINOVA TRANSACTIONS ERROR =========="
        );
        console.error("Error:", err);
        console.error(
          "Status:",
          err?.response?.status
        );
        console.error(
          "Response:",
          err?.response?.data
        );

        setTransactions([]);

        if (err?.response?.status === 401) {
          setError(
            "Your session has expired. Please login again."
          );
        } else if (err?.response?.status === 404) {
          setError(
            "Transaction API not found. Check /api/transactions."
          );
        } else {
          setError(
            err?.response?.data?.message ||
              "Unable to connect to Finova server."
          );
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);



  /* ==========================================================
     SUMMARY
  ========================================================== */

  const totalIncome = useMemo(() => {
    return transactions
      .filter(
        (item) =>
          item.type === "income"
      )
      .reduce(
        (sum, item) =>
          sum + Number(item.amount || 0),
        0
      );
  }, [transactions]);


  const totalExpense = useMemo(() => {
    return transactions
      .filter(
        (item) =>
          item.type === "expense"
      )
      .reduce(
        (sum, item) =>
          sum + Number(item.amount || 0),
        0
      );
  }, [transactions]);


  const balance =
    totalIncome - totalExpense;


  /* ==========================================================
     FILTER TRANSACTIONS
  ========================================================== */

  const filteredTransactions = useMemo(() => {
    const searchValue =
      search.trim().toLowerCase();

    return transactions.filter(
      (transaction) => {
        const matchesTab =
          activeTab === "all" ||
          transaction.type === activeTab;

        const matchesSearch =
          !searchValue ||
          transaction.category
            ?.toLowerCase()
            .includes(searchValue) ||
          transaction.description
            ?.toLowerCase()
            .includes(searchValue) ||
          transaction.paymentMethod
            ?.toLowerCase()
            .includes(searchValue) ||
          formatDate(transaction.date)
            .toLowerCase()
            .includes(searchValue);

        const matchesCategory =
          categoryFilter ===
            "All Categories" ||
          transaction.category ===
            categoryFilter;

        return (
          matchesTab &&
          matchesSearch &&
          matchesCategory
        );
      }
    );
  }, [
    transactions,
    activeTab,
    search,
    categoryFilter,
  ]);


  /* ==========================================================
     OPEN ADD MODAL
  ========================================================== */

  const openAddModal = () => {
    setEditingTransaction(null);
    setMenuId(null);
    setError("");
    setShowModal(true);
  };


  /* ==========================================================
     OPEN EDIT MODAL
  ========================================================== */

  const openEditModal = (
    transaction
  ) => {
    setEditingTransaction(
      transaction
    );

    setMenuId(null);
    setError("");
    setShowModal(true);
  };


  /* ==========================================================
     CLOSE MODAL
  ========================================================== */

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingTransaction(null);
  };


  /* ==========================================================
     CREATE / UPDATE
  ========================================================== */

  const saveTransaction = async (
    formData
  ) => {
    try {
      setSaving(true);
      setError("");

      const payload = {
        type: formData.type,

        amount: Number(
          formData.amount
        ),

        category:
          formData.type === "income"
            ? "Income"
            : formData.category,

        description:
          formData.description.trim(),

        paymentMethod:
          formData.paymentMethod,

        date: new Date(
          `${formData.date}T12:00:00`
        ).toISOString(),
      };


      let response;


      if (editingTransaction) {
        response = await api.put(
          `/transactions/${editingTransaction._id}`,
          payload
        );
      } else {
        response = await api.post(
          "/transactions",
          payload
        );
      }


      if (
        response.data?.success
      ) {
        setShowModal(false);
        setEditingTransaction(
          null
        );

        await fetchTransactions();
      } else {
        setError(
          response.data?.message ||
            "Unable to save transaction."
        );
      }
    } catch (err) {
      console.error(
        "Save transaction error:",
        err
      );

      console.error(
        "Transaction API response:",
        err?.response?.data || err?.message
      );

      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to save transaction. Check the backend terminal for the exact error."
      );
    } finally {
      setSaving(false);
    }
  };


  /* ==========================================================
     DELETE
  ========================================================== */

  const requestDeleteTransaction = (transaction) => {
    setMenuId(null);
    setError("");
    setDeleteTarget(transaction);
  };

  const closeDeleteModal = () => {
    if (saving) return;
    setDeleteTarget(null);
  };

  const deleteTransaction = async () => {
    if (!deleteTarget?._id) return;

    const id = deleteTarget._id;

    try {
      setMenuId(null);
      setError("");
      setSaving(true);

      const response = await api.delete(
        `/transactions/${id}`
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message ||
            "Unable to delete transaction."
        );
      }

      setTransactions((current) =>
        current.filter((item) => item._id !== id)
      );

      setDeleteTarget(null);
    } catch (err) {
      console.error(
        "Delete transaction error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to delete transaction."
      );
    } finally {
      setSaving(false);
    }
  };


  return (
    <>
      <style>{`

        /* =====================================================
           FINOVA TRANSACTIONS
        ===================================================== */

        .transactions-page {
          --tx-bg: #f5f7ff;
          --tx-card: #ffffff;
          --tx-card-soft: #f8f9ff;
          --tx-border: #e2e7f3;

          --tx-text: #111a33;
          --tx-text-secondary: #66728d;
          --tx-text-muted: #96a1b7;

          --tx-primary: #4f63f5;
          --tx-primary-2: #8b5cf6;
          --tx-blue: #3882f6;

          --tx-green: #08c995;
          --tx-green-2: #00a878;

          --tx-red: #ff4f70;
          --tx-red-2: #ed3159;

          --tx-purple: #a855f7;
          --tx-orange: #f59e0b;
          --tx-pink: #ec4899;

          --tx-shadow:
            0 15px 45px
            rgba(49, 65, 115, 0.08);

          position: relative;

          width: 100%;

          max-width: 1500px;

          margin: 0 auto;

          color: var(--tx-text);
        }


        /* =====================================================
           DARK MODE
        ===================================================== */

        .transactions-page.theme-dark {
          --tx-bg: #07101f;
          --tx-card: #0c1b31;
          --tx-card-soft: #101f37;

          --tx-border: #1c3659;

          --tx-text: #f5f8ff;
          --tx-text-secondary: #8da7ca;
          --tx-text-muted: #6681a6;

          --tx-primary: #4f83ff;
          --tx-primary-2: #9b5cff;

          --tx-green: #00e7b0;
          --tx-green-2: #00b889;

          --tx-red: #ff4f70;
          --tx-red-2: #ff315e;

          --tx-shadow:
            0 18px 55px
            rgba(0, 0, 0, 0.25);
        }


        /* =====================================================
           HEADER
        ===================================================== */

        .transactions-header {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 20px;

          margin-bottom: 24px;
        }


        .transactions-heading h1 {
          margin: 0;

          font-family:
            "Plus Jakarta Sans",
            sans-serif;

          font-size: 26px;

          font-weight: 800;

          letter-spacing: -0.7px;

          background:
            linear-gradient(
              100deg,
              var(--tx-text),
              var(--tx-primary),
              var(--tx-primary-2)
            );

          -webkit-background-clip: text;

          background-clip: text;

          -webkit-text-fill-color:
            transparent;
        }


        .transactions-heading p {
          margin: 7px 0 0;

          color:
            var(--tx-text-secondary);

          font-size: 11px;

          line-height: 1.5;
        }


        /* =====================================================
           ADD BUTTON
        ===================================================== */

        .add-transaction-btn {
          position: relative;

          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          padding: 12px 18px;

          border: 1px solid
            rgba(111, 119, 255, 0.45);

          border-radius: 12px;

          background:
            linear-gradient(
              135deg,
              #3985ff 0%,
              #6267f5 48%,
              #9b55ed 100%
            );

          color: white;

          font-size: 10px;

          font-weight: 800;

          cursor: pointer;

          box-shadow:
            0 10px 28px
            rgba(75, 89, 245, 0.28);

          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }


        .add-transaction-btn::before {
          content: "";

          position: absolute;

          inset: 1px;

          border-radius: 11px;

          background:
            linear-gradient(
              120deg,
              rgba(255,255,255,0.18),
              transparent 45%
            );

          pointer-events: none;
        }


        .add-transaction-btn:hover {
          transform:
            translateY(-2px);

          box-shadow:
            0 15px 35px
            rgba(75, 89, 245, 0.38);
        }


        .add-transaction-btn:active {
          transform:
            translateY(0);
        }


        /* =====================================================
           SUMMARY
        ===================================================== */

        .transaction-summary {
          display: grid;

          grid-template-columns:
            repeat(3, 1fr);

          gap: 14px;

          margin-bottom: 17px;
        }


        .summary-card {
          position: relative;

          min-height: 118px;

          overflow: hidden;

          padding: 19px;

          border-radius: 18px;

          background:
            linear-gradient(
              145deg,
              var(--tx-card),
              var(--tx-card-soft)
            );

          border: 1px solid
            var(--tx-border);

          box-shadow:
            var(--tx-shadow);

          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }


        .summary-card::before {
          content: "";

          position: absolute;

          top: 0;

          left: 18px;

          right: 18px;

          height: 3px;

          border-radius:
            0 0 8px 8px;

          background:
            linear-gradient(
              90deg,
              var(--tx-primary),
              var(--tx-primary-2)
            );
        }


        .summary-card::after {
          content: "";

          position: absolute;

          width: 150px;

          height: 150px;

          right: -70px;

          bottom: -90px;

          border-radius: 50%;

          background:
            radial-gradient(
              circle,
              rgba(79,99,245,0.18),
              transparent 68%
            );

          pointer-events: none;
        }


        .summary-card:hover {
          transform:
            translateY(-2px);

          box-shadow:
            0 18px 45px
            rgba(57, 91, 170, 0.12);
        }


        /* Balance */

        .summary-card.balance-card::before {
          background:
            linear-gradient(
              90deg,
              #3985ff,
              #765bf6,
              #a855f7
            );
        }


        .summary-card.balance-card::after {
          background:
            radial-gradient(
              circle,
              rgba(74, 104, 255, 0.25),
              transparent 68%
            );
        }


        /* Income */

        .summary-card.income-card::before {
          background:
            linear-gradient(
              90deg,
              #00e7b0,
              #10dca2
            );
        }


        .summary-card.income-card::after {
          background:
            radial-gradient(
              circle,
              rgba(0, 231, 176, 0.22),
              transparent 68%
            );
        }


        /* Expense */

        .summary-card.expense-card::before {
          background:
            linear-gradient(
              90deg,
              #ff4268,
              #ec4899
            );
        }


        .summary-card.expense-card::after {
          background:
            radial-gradient(
              circle,
              rgba(255, 67, 104, 0.22),
              transparent 68%
            );
        }


        .summary-card-top {
          position: relative;

          z-index: 2;

          display: flex;

          align-items: center;

          justify-content:
            space-between;
        }


        .summary-label {
          color:
            var(--tx-text-secondary);

          font-size: 10px;

          font-weight: 700;
        }


        .summary-icon {
          width: 35px;

          height: 35px;

          display: grid;

          place-items: center;

          border-radius: 11px;

          position: relative;

          overflow: hidden;
        }


        .summary-icon::after {
          content: "";

          position: absolute;

          inset: 0;

          background:
            linear-gradient(
              135deg,
              rgba(255,255,255,0.15),
              transparent
            );
        }


        .summary-icon.balance {
          background:
            rgba(68, 111, 255, 0.14);

          color: #5d8cff;

          box-shadow:
            0 0 25px
            rgba(68, 111, 255, 0.12);
        }


        .summary-icon.income {
          background:
            rgba(0, 215, 165, 0.13);

          color: var(--tx-green);

          box-shadow:
            0 0 25px
            rgba(0, 215, 165, 0.14);
        }


        .summary-icon.expense {
          background:
            rgba(255, 64, 101, 0.13);

          color: var(--tx-red);

          box-shadow:
            0 0 25px
            rgba(255, 64, 101, 0.14);
        }


        .summary-amount {
          position: relative;

          z-index: 2;

          display: block;

          margin-top: 14px;

          font-family:
            "Plus Jakarta Sans",
            sans-serif;

          font-size: 22px;

          font-weight: 850;

          letter-spacing: -0.5px;
        }


        .balance-card
          .summary-amount {
          color:
            var(--tx-text);
        }


        .income-card
          .summary-amount {
          color:
            var(--tx-green);

          text-shadow:
            0 0 20px
            rgba(0, 225, 173, 0.15);
        }


        .expense-card
          .summary-amount {
          color:
            var(--tx-red);

          text-shadow:
            0 0 20px
            rgba(255, 65, 100, 0.15);
        }


        /* =====================================================
           MAIN CONTAINER
        ===================================================== */

        .transactions-container {
          position: relative;

          overflow: hidden;

          background:
            linear-gradient(
              145deg,
              var(--tx-card),
              var(--tx-card-soft)
            );

          border: 1px solid
            var(--tx-border);

          border-radius: 20px;

          box-shadow:
            var(--tx-shadow);
        }


        .transactions-container::before {
          content: "";

          position: absolute;

          top: -130px;

          right: -100px;

          width: 300px;

          height: 300px;

          border-radius: 50%;

          background:
            radial-gradient(
              circle,
              rgba(91, 91, 255, 0.08),
              transparent 68%
            );

          pointer-events: none;
        }


        /* =====================================================
           TOOLBAR
        ===================================================== */

        .transactions-toolbar {
          position: relative;

          z-index: 2;

          padding: 17px 20px;

          border-bottom:
            1px solid
            var(--tx-border);
        }


        .transactions-toolbar-top {
          display: flex;

          align-items: center;

          justify-content:
            space-between;

          gap: 15px;
        }


        /* =====================================================
           TABS
        ===================================================== */

        .transaction-tabs {
          display: flex;

          gap: 4px;

          padding: 4px;

          border-radius: 11px;

          background:
            var(--tx-bg);

          border: 1px solid
            rgba(80, 105, 160, 0.12);
        }


        .transaction-tab {
          position: relative;

          min-width: 68px;

          padding: 8px 13px;

          border: none;

          border-radius: 8px;

          background:
            transparent;

          color:
            var(--tx-text-muted);

          font-size: 9px;

          font-weight: 750;

          cursor: pointer;

          transition:
            0.2s ease;
        }


        .transaction-tab:hover {
          color:
            var(--tx-text-secondary);
        }


        .transaction-tab.active {
          color: white;

          background:
            linear-gradient(
              135deg,
              #3985ff,
              #745df5
            );

          box-shadow:
            0 5px 15px
            rgba(65, 94, 240, 0.25);
        }


        .transaction-tab.income-tab.active {
          background:
            linear-gradient(
              135deg,
              #00c995,
              #00a980
            );

          box-shadow:
            0 5px 15px
            rgba(0, 201, 149, 0.22);
        }


        .transaction-tab.expense-tab.active {
          background:
            linear-gradient(
              135deg,
              #ff4d70,
              #ec4899
            );

          box-shadow:
            0 5px 15px
            rgba(255, 77, 112, 0.22);
        }


        /* =====================================================
           FILTERS
        ===================================================== */

        .transaction-filters {
          display: flex;

          align-items: center;

          gap: 9px;
        }


        .transaction-search {
          width: 245px;

          height: 38px;

          display: flex;

          align-items: center;

          gap: 8px;

          padding: 0 11px;

          border-radius: 10px;

          background:
            var(--tx-bg);

          border: 1px solid
            var(--tx-border);

          transition:
            0.2s ease;
        }


        .transaction-search:focus-within {
          border-color:
            var(--tx-primary);

          box-shadow:
            0 0 0 3px
            rgba(79, 99, 245, 0.1);
        }


        .transaction-search svg {
          flex-shrink: 0;

          color:
            var(--tx-text-muted);
        }


        .transaction-search input {
          width: 100%;

          border: none;

          outline: none;

          background:
            transparent;

          color:
            var(--tx-text);

          font-size: 9px;
        }


        .transaction-search input::placeholder {
          color:
            var(--tx-text-muted);
        }


        /* =====================================================
           SELECT
        ===================================================== */

        .transaction-select {
          position: relative;

          height: 38px;

          display: flex;

          align-items: center;

          gap: 7px;

          padding: 0 10px;

          border-radius: 10px;

          background:
            var(--tx-bg);

          border: 1px solid
            var(--tx-border);

          color:
            var(--tx-text-secondary);

          font-size: 9px;

          font-weight: 650;
        }


        .transaction-select > svg {
          flex-shrink: 0;
        }


        .transaction-select select {
          min-width: 105px;

          border: none;

          outline: none;

          appearance: none;

          background:
            transparent;

          color:
            var(--tx-text-secondary);

          font-size: 9px;

          font-weight: 650;

          cursor: pointer;
        }


        .transaction-select select option {
          background:
            var(--tx-card);

          color:
            var(--tx-text);
        }


        .filter-chevron {
          pointer-events: none;
        }


        /* =====================================================
           TABLE
        ===================================================== */

        .transactions-table-wrapper {
          position: relative;

          z-index: 2;

          width: 100%;

          overflow-x: auto;
        }


        .transactions-table {
          width: 100%;

          min-width: 800px;

          border-collapse:
            separate;

          border-spacing: 0;
        }


        .transactions-table th {
          padding: 13px 20px;

          text-align: left;

          color:
            var(--tx-text-muted);

          background:
            rgba(100, 120, 180, 0.025);

          border-bottom:
            1px solid
            var(--tx-border);

          font-size: 8px;

          font-weight: 800;

          text-transform:
            uppercase;

          letter-spacing: 0.6px;
        }


        .transactions-table td {
          padding: 14px 20px;

          border-bottom:
            1px solid
            var(--tx-border);

          font-size: 10px;

          color:
            var(--tx-text);
        }


        .transactions-table tbody tr {
          position: relative;

          transition:
            background 0.18s ease,
            transform 0.18s ease;
        }


        .transactions-table tbody tr:hover {
          background:
            linear-gradient(
              90deg,
              rgba(73, 112, 255, 0.045),
              rgba(142, 84, 246, 0.035)
            );
        }


        .transactions-table tbody tr:last-child td {
          border-bottom: none;
        }


        /* =====================================================
           INCOME ROW EFFECT
        ===================================================== */

        .transactions-table tbody tr.income-row {
          background:
            linear-gradient(
              90deg,
              rgba(0, 210, 160, 0.025),
              transparent 55%
            );
        }


        .transactions-table tbody tr.income-row:hover {
          background:
            linear-gradient(
              90deg,
              rgba(0, 220, 166, 0.09),
              rgba(0, 220, 166, 0.025)
            );
        }


        .transactions-table tbody tr.income-row
          td:first-child {
          box-shadow:
            inset 3px 0 0
            rgba(0, 218, 167, 0.65);
        }


        /* =====================================================
           EXPENSE ROW EFFECT
        ===================================================== */

        .transactions-table tbody tr.expense-row {
          background:
            linear-gradient(
              90deg,
              rgba(255, 65, 100, 0.025),
              transparent 55%
            );
        }


        .transactions-table tbody tr.expense-row:hover {
          background:
            linear-gradient(
              90deg,
              rgba(255, 65, 100, 0.09),
              rgba(255, 65, 100, 0.025)
            );
        }


        .transactions-table tbody tr.expense-row
          td:first-child {
          box-shadow:
            inset 3px 0 0
            rgba(255, 69, 103, 0.65);
        }


        /* =====================================================
           TRANSACTION NAME
        ===================================================== */

        .transaction-name {
          display: flex;

          align-items: center;

          gap: 11px;
        }


        .transaction-list-icon {
          position: relative;

          width: 39px;

          height: 39px;

          flex-shrink: 0;

          display: grid;

          place-items: center;

          overflow: hidden;

          border-radius: 11px;

          background:
            rgba(70, 110, 255, 0.12);

          color:
            #5e89ff;

          border:
            1px solid
            rgba(75, 110, 255, 0.12);

          transition:
            0.2s ease;
        }


        .transaction-list-icon::after {
          content: "";

          position: absolute;

          inset: 0;

          background:
            linear-gradient(
              135deg,
              rgba(255,255,255,0.15),
              transparent 55%
            );
        }


        .transaction-name.food
          .transaction-list-icon {
          background:
            rgba(245, 158, 11, 0.13);

          color:
            #f59e0b;

          border-color:
            rgba(245, 158, 11, 0.12);
        }


        .transaction-name.bill
          .transaction-list-icon {
          background:
            rgba(255, 65, 100, 0.12);

          color:
            var(--tx-red);

          border-color:
            rgba(255, 65, 100, 0.12);
        }


        .transaction-name.income
          .transaction-list-icon {
          background:
            rgba(0, 215, 165, 0.13);

          color:
            var(--tx-green);

          border-color:
            rgba(0, 215, 165, 0.13);

          box-shadow:
            0 0 18px
            rgba(0, 215, 165, 0.08);
        }


        .transaction-name.travel
          .transaction-list-icon {
          background:
            rgba(139, 92, 246, 0.13);

          color:
            #9b70ff;
        }


        .transaction-name.health
          .transaction-list-icon {
          background:
            rgba(236, 72, 153, 0.13);

          color:
            #ec4899;
        }


        .transaction-name.education
          .transaction-list-icon {
          background:
            rgba(56, 130, 246, 0.13);

          color:
            #5793ff;
        }


        .transaction-title {
          display: flex;

          flex-direction: column;

          gap: 3px;

          min-width: 130px;
        }


        .transaction-title strong {
          color:
            var(--tx-text);

          font-size: 10px;

          font-weight: 750;
        }


        .transaction-title span {
          color:
            var(--tx-text-muted);

          font-size: 8px;
        }


        /* =====================================================
           DESCRIPTION
        ===================================================== */

        .transaction-description {
          max-width: 180px;

          color:
            var(--tx-text-secondary);

          font-size: 9px;

          white-space: nowrap;

          overflow: hidden;

          text-overflow: ellipsis;
        }


        .transaction-description.empty {
          color:
            var(--tx-text-muted);
        }


        /* =====================================================
           CATEGORY BADGE
        ===================================================== */

        .category-badge {
          display: inline-flex;

          align-items: center;

          padding: 5px 9px;

          border-radius: 20px;

          background:
            rgba(92, 112, 170, 0.09);

          color:
            var(--tx-text-secondary);

          border:
            1px solid
            rgba(100, 120, 170, 0.08);

          font-size: 8px;

          font-weight: 700;

          white-space: nowrap;
        }


        .income-row
          .category-badge {
          background:
            rgba(0, 210, 160, 0.09);

          color:
            var(--tx-green);

          border-color:
            rgba(0, 210, 160, 0.1);
        }


        .expense-row
          .category-badge {
          background:
            rgba(255, 70, 105, 0.08);

          color:
            var(--tx-red);
        }


        /* =====================================================
           DATE
        ===================================================== */

        .transaction-date {
          display: flex;

          flex-direction: column;

          gap: 3px;
        }


        .transaction-date strong {
          color:
            var(--tx-text);

          font-size: 9px;

          font-weight: 700;
        }


        .transaction-date span {
          color:
            var(--tx-text-muted);

          font-size: 8px;
        }


        /* =====================================================
           PAYMENT
        ===================================================== */

        .payment-method {
          display: inline-flex;

          align-items: center;

          gap: 5px;

          color:
            var(--tx-text-secondary);

          font-size: 8px;

          font-weight: 650;
        }


        .payment-method svg {
          color:
            var(--tx-primary);
        }


        /* =====================================================
           AMOUNT
        ===================================================== */

        .amount-cell {
          font-family:
            "Plus Jakarta Sans",
            sans-serif;

          font-size: 10px !important;

          font-weight: 850;

          white-space: nowrap;
        }


        .amount-cell.income {
          color:
            var(--tx-green);

          text-shadow:
            0 0 18px
            rgba(0, 225, 173, 0.16);
        }


        .amount-cell.expense {
          color:
            var(--tx-red);

          text-shadow:
            0 0 18px
            rgba(255, 65, 100, 0.16);
        }


        /* =====================================================
           TYPE BADGE
        ===================================================== */

        .type-badge {
          display: inline-flex;

          align-items: center;

          gap: 5px;

          padding: 5px 8px;

          border-radius: 20px;

          font-size: 8px;

          font-weight: 800;
        }


        .type-badge.income {
          color:
            var(--tx-green);

          background:
            rgba(0, 215, 165, 0.09);

          border:
            1px solid
            rgba(0, 215, 165, 0.11);
        }


        .type-badge.expense {
          color:
            var(--tx-red);

          background:
            rgba(255, 65, 100, 0.09);

          border:
            1px solid
            rgba(255, 65, 100, 0.11);
        }


        /* =====================================================
           ACTION BUTTON
        ===================================================== */

        .action-cell {
          position: relative;

          width: 50px;

          text-align: right;
        }


        .more-btn {
          width: 31px;

          height: 31px;

          display: grid;

          place-items: center;

          border:
            1px solid transparent;

          border-radius: 9px;

          background:
            transparent;

          color:
            var(--tx-text-muted);

          cursor: pointer;

          transition:
            0.2s ease;
        }


        .more-btn:hover {
          background:
            var(--tx-bg);

          border-color:
            var(--tx-border);

          color:
            var(--tx-text);
        }


        /* =====================================================
           ACTION MENU
        ===================================================== */

        .action-menu {
          position: absolute;

          right: 12px;

          top: 49px;

          width: 135px;

          padding: 5px;

          border-radius: 11px;

          background:
            var(--tx-card);

          border:
            1px solid
            var(--tx-border);

          box-shadow:
            0 18px 45px
            rgba(0, 0, 0, 0.22);

          z-index: 50;

          animation:
            menuIn 0.15s ease;
        }


        @keyframes menuIn {
          from {
            opacity: 0;

            transform:
              translateY(-5px)
              scale(0.97);
          }

          to {
            opacity: 1;

            transform:
              translateY(0)
              scale(1);
          }
        }


        .action-menu button {
          width: 100%;

          display: flex;

          align-items: center;

          gap: 8px;

          padding: 9px;

          border: none;

          border-radius: 8px;

          background:
            transparent;

          color:
            var(--tx-text-secondary);

          font-size: 9px;

          font-weight: 650;

          cursor: pointer;

          text-align: left;
        }


        .action-menu button:hover {
          background:
            var(--tx-bg);

          color:
            var(--tx-text);
        }


        .action-menu button.delete:hover {
          color:
            var(--tx-red);

          background:
            rgba(255, 65, 100, 0.09);
        }


        /* =====================================================
           EMPTY
        ===================================================== */

        .empty-transactions {
          min-height: 250px;

          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          padding: 50px 20px;

          text-align: center;
        }


        .empty-icon {
          width: 54px;

          height: 54px;

          display: grid;

          place-items: center;

          margin-bottom: 14px;

          border-radius: 16px;

          color:
            var(--tx-primary);

          background:
            linear-gradient(
              135deg,
              rgba(56, 130, 246, 0.14),
              rgba(139, 92, 246, 0.14)
            );

          box-shadow:
            0 10px 30px
            rgba(70, 90, 220, 0.08);
        }


        .empty-transactions h3 {
          margin: 0;

          color:
            var(--tx-text);

          font-size: 13px;

          font-weight: 800;
        }


        .empty-transactions p {
          margin: 6px 0 0;

          color:
            var(--tx-text-muted);

          font-size: 9px;
        }


        .empty-add-btn {
          margin-top: 16px;

          display: inline-flex;

          align-items: center;

          gap: 6px;

          padding: 8px 12px;

          border: none;

          border-radius: 9px;

          background:
            linear-gradient(
              135deg,
              #3985ff,
              #8559ee
            );

          color: white;

          font-size: 9px;

          font-weight: 750;

          cursor: pointer;
        }


        /* =====================================================
           LOADING
        ===================================================== */

        .transactions-loading {
          min-height: 250px;

          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          color:
            var(--tx-text-muted);
        }


        .loading-spinner {
          animation:
            transactionSpin 0.8s
            linear infinite;

          color:
            var(--tx-primary);

          margin-bottom: 10px;
        }


        @keyframes transactionSpin {
          to {
            transform:
              rotate(360deg);
          }
        }


        .transactions-loading span {
          font-size: 9px;
        }


        /* =====================================================
           ERROR
        ===================================================== */

        .transaction-error {
          display: flex;

          align-items: center;

          gap: 8px;

          margin-bottom: 15px;

          padding: 11px 13px;

          border-radius: 10px;

          color:
            var(--tx-red);

          background:
            rgba(255, 65, 100, 0.08);

          border:
            1px solid
            rgba(255, 65, 100, 0.15);

          font-size: 9px;

          font-weight: 650;
        }


        .transaction-error svg {
          flex-shrink: 0;
        }


        .retry-btn {
          margin-left: auto;

          display: inline-flex;

          align-items: center;

          gap: 5px;

          padding: 6px 9px;

          border:
            1px solid
            rgba(255, 65, 100, 0.2);

          border-radius: 7px;

          background:
            transparent;

          color:
            var(--tx-red);

          font-size: 8px;

          font-weight: 750;

          cursor: pointer;
        }


        /* =====================================================
           TRANSACTION MODAL - POLISHED DESIGN
        ===================================================== */

        .transaction-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 500;

          display: flex;
          align-items: center;
          justify-content: center;

          padding: 24px;

          background: rgba(6, 12, 28, 0.68);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);

          animation: txOverlayIn 0.2s ease;
        }

        @keyframes txOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .transaction-modal {
          position: relative;
          width: min(100%, 620px);
          max-height: 92vh;
          overflow-y: auto;
          overflow-x: hidden;

          border-radius: 22px;
          background: var(--tx-card);
          border: 1px solid var(--tx-border);

          box-shadow:
            0 30px 80px rgba(0, 0, 0, 0.30),
            0 8px 28px rgba(0, 0, 0, 0.12);

          animation: transactionModalIn 0.24s ease;
        }

        .transaction-modal::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          border-radius: 22px 22px 0 0;

          background:
            linear-gradient(
              90deg,
              #3985ff,
              #705cf5,
              #a855f7,
              #ec4899
            );
        }

        @keyframes transactionModalIn {
          from {
            opacity: 0;
            transform: translateY(12px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .transaction-modal::-webkit-scrollbar {
          width: 7px;
        }

        .transaction-modal::-webkit-scrollbar-track {
          background: transparent;
        }

        .transaction-modal::-webkit-scrollbar-thumb {
          background: rgba(120, 140, 180, 0.30);
          border-radius: 20px;
        }

        /* =====================================================
           HEADER
        ===================================================== */

        .modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 18px;

          padding: 22px 24px 18px;
          border-bottom: 1px solid var(--tx-border);
        }

        .modal-header h2 {
          margin: 0;
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 18px;
          line-height: 1.3;
          font-weight: 800;
          letter-spacing: -0.35px;
          color: var(--tx-text);
        }

        .modal-header p {
          margin: 5px 0 0;
          color: var(--tx-text-secondary);
          font-size: 10px;
          line-height: 1.45;
        }

        .modal-close {
          width: 34px;
          height: 34px;
          flex-shrink: 0;

          display: grid;
          place-items: center;

          border: 1px solid var(--tx-border);
          border-radius: 9px;
          background: var(--tx-bg);
          color: var(--tx-text-secondary);
          cursor: pointer;

          transition:
            color 0.18s ease,
            background 0.18s ease,
            border-color 0.18s ease,
            transform 0.18s ease;
        }

        .modal-close:hover {
          color: var(--tx-red);
          border-color: rgba(255, 65, 100, 0.30);
          background: rgba(255, 65, 100, 0.07);
          transform: rotate(3deg);
        }

        /* =====================================================
           FORM
        ===================================================== */

        .transaction-form {
          padding: 21px 24px 23px;
        }

        .form-group {
          margin-bottom: 16px;
        }

        .form-group label {
          display: block;
          margin-bottom: 7px;
          color: var(--tx-text-secondary);
          font-size: 10px;
          line-height: 1.2;
          font-weight: 750;
        }

        .form-input {
          width: 100%;
          height: 45px;
          box-sizing: border-box;
          padding: 0 12px;

          border-radius: 10px;
          background: var(--tx-bg);
          border: 1px solid var(--tx-border);
          outline: none;

          color: var(--tx-text);
          font-family: inherit;
          font-size: 11px;

          transition:
            border-color 0.18s ease,
            box-shadow 0.18s ease,
            background 0.18s ease;
        }

        .form-input::placeholder {
          color: var(--tx-text-muted);
        }

        .form-input:hover {
          border-color: rgba(79, 99, 245, 0.28);
        }

        .form-input:focus {
          border-color: var(--tx-primary);
          box-shadow: 0 0 0 3px rgba(79, 99, 245, 0.10);
          background: var(--tx-card);
        }

        .form-input:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .form-input option {
          background: var(--tx-card);
          color: var(--tx-text);
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        /* =====================================================
           TRANSACTION TYPE
        ===================================================== */

        .type-selector {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .type-option {
          height: 50px;

          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;

          border-radius: 11px;
          background: var(--tx-bg);
          border: 1px solid var(--tx-border);
          color: var(--tx-text-secondary);

          font-size: 11px;
          font-weight: 750;
          cursor: pointer;

          transition:
            transform 0.18s ease,
            border-color 0.18s ease,
            background 0.18s ease,
            color 0.18s ease,
            box-shadow 0.18s ease;
        }

        .type-option:hover {
          transform: translateY(-1px);
          border-color: rgba(79, 99, 245, 0.30);
          color: var(--tx-text);
        }

        .type-option.active.income {
          border-color: rgba(0, 215, 165, 0.50);
          background:
            linear-gradient(
              135deg,
              rgba(0, 215, 165, 0.14),
              rgba(0, 215, 165, 0.04)
            );
          color: var(--tx-green);
          box-shadow: 0 7px 22px rgba(0, 215, 165, 0.08);
        }

        .type-option.active.expense {
          border-color: rgba(255, 65, 100, 0.50);
          background:
            linear-gradient(
              135deg,
              rgba(255, 65, 100, 0.14),
              rgba(255, 65, 100, 0.04)
            );
          color: var(--tx-red);
          box-shadow: 0 7px 22px rgba(255, 65, 100, 0.08);
        }

        /* =====================================================
           AMOUNT
        ===================================================== */

        .form-grid .form-group:first-child .form-input[type="number"] {
          font-size: 13px;
          font-weight: 750;
        }

        /* =====================================================
           DATE
        ===================================================== */

        .date-input-wrapper {
          position: relative;
        }

        .date-input-wrapper svg {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--tx-primary);
          pointer-events: none;
          z-index: 2;
        }

        .date-input-wrapper .form-input {
          padding-left: 36px;
        }

        /* =====================================================
           PAYMENT METHODS
        ===================================================== */

        .payment-method-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 9px;
        }

        .payment-option {
          min-height: 44px;

          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          padding: 7px 8px;

          border-radius: 10px;
          background: var(--tx-bg);
          border: 1px solid var(--tx-border);
          color: var(--tx-text-secondary);

          font-size: 9px;
          font-weight: 700;
          cursor: pointer;

          transition:
            transform 0.18s ease,
            color 0.18s ease,
            border-color 0.18s ease,
            background 0.18s ease,
            box-shadow 0.18s ease;
        }

        .payment-option svg {
          flex-shrink: 0;
        }

        .payment-option:hover {
          transform: translateY(-1px);
          color: var(--tx-text);
          border-color: rgba(79, 99, 245, 0.30);
        }

        .payment-option.active {
          color: var(--tx-primary);
          background:
            linear-gradient(
              135deg,
              rgba(79, 99, 245, 0.13),
              rgba(139, 92, 246, 0.06)
            );
          border-color: rgba(79, 99, 245, 0.42);
          box-shadow: 0 5px 15px rgba(79, 99, 245, 0.08);
        }

        /* =====================================================
           ERROR
        ===================================================== */

        .transaction-form .transaction-error {
          margin-bottom: 16px;
        }

        /* =====================================================
           ACTIONS
        ===================================================== */

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;

          padding-top: 6px;
          margin-top: 2px;
          border-top: 1px solid var(--tx-border);
        }

        .modal-cancel {
          min-height: 42px;
          padding: 0 17px;

          border-radius: 9px;
          background: var(--tx-bg);
          border: 1px solid var(--tx-border);
          color: var(--tx-text-secondary);

          font-size: 10px;
          font-weight: 750;
          cursor: pointer;

          transition:
            color 0.18s ease,
            background 0.18s ease,
            border-color 0.18s ease;
        }

        .modal-cancel:hover {
          color: var(--tx-text);
          border-color: rgba(79, 99, 245, 0.25);
        }

        .modal-save {
          min-width: 142px;
          min-height: 42px;

          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          padding: 0 18px;

          border: none;
          border-radius: 9px;

          background:
            linear-gradient(
              135deg,
              #3985ff,
              #745df5,
              #9555ed
            );

          color: white;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;

          box-shadow:
            0 8px 20px
            rgba(76, 87, 239, 0.22);

          transition:
            transform 0.18s ease,
            box-shadow 0.18s ease;
        }

        .modal-save:hover {
          transform: translateY(-1px);
          box-shadow:
            0 11px 27px
            rgba(76, 87, 239, 0.32);
        }

        .modal-save:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .button-spinner {
          animation: transactionSpin 0.8s linear infinite;
        }

        /* =====================================================
           MODAL RESPONSIVE
        ===================================================== */

        @media (max-width: 650px) {
          .transaction-modal-overlay {
            padding: 14px;
          }

          .transaction-modal {
            width: 100%;
            max-height: 94vh;
            border-radius: 20px;
          }

          .modal-header {
            padding: 20px;
          }

          .transaction-form {
            padding: 19px 20px 20px;
          }
        }

        @media (max-width: 520px) {
          .transaction-modal-overlay {
            align-items: flex-end;
            padding: 0;
          }

          .transaction-modal {
            width: 100%;
            max-height: 94vh;
            border-radius: 20px 20px 0 0;
          }

          .modal-header {
            padding: 19px;
          }

          .transaction-form {
            padding: 19px;
          }

          .form-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .payment-method-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .modal-actions {
            flex-direction: row;
          }
        }

        /* =====================================================
           LIGHT MODE EXTRA COLOR
        ===================================================== */

        .transactions-page:not(.theme-dark)
          .summary-card.balance-card {
          background:
            linear-gradient(
              135deg,
              #ffffff 0%,
              #f4f7ff 55%,
              #eef1ff 100%
            );
        }


        .transactions-page:not(.theme-dark)
          .summary-card.income-card {
          background:
            linear-gradient(
              135deg,
              #ffffff 0%,
              #f0fffa 55%,
              #e9fff8 100%
            );
        }


        .transactions-page:not(.theme-dark)
          .summary-card.expense-card {
          background:
            linear-gradient(
              135deg,
              #ffffff 0%,
              #fff4f7 55%,
              #ffedf2 100%
            );
        }


        .transactions-page:not(.theme-dark)
          .transactions-container {
          background:
            linear-gradient(
              145deg,
              #ffffff,
              #f8f9ff
            );
        }


        /* =====================================================
           MOBILE
        ===================================================== */

        @media (max-width: 1050px) {

          .transactions-table {
            min-width: 760px;
          }

          .transaction-description {
            max-width: 130px;
          }

        }


        @media (max-width: 850px) {

          .transaction-summary {
            grid-template-columns:
              1fr 1fr 1fr;
          }

          .transactions-toolbar-top {
            flex-direction: column;

            align-items: stretch;
          }

          .transaction-filters {
            width: 100%;
          }

          .transaction-search {
            flex: 1;

            width: auto;
          }

        }


        @media (max-width: 700px) {

          .transactions-header {
            align-items: flex-start;
          }

          .transactions-heading h1 {
            font-size: 22px;
          }

          .transaction-summary {
            grid-template-columns: 1fr;
          }

          .summary-card {
            min-height: 105px;
          }

          .transaction-filters {
            flex-direction: column;
          }

          .transaction-search {
            width: 100%;
          }

          .transaction-select {
            width: 100%;

            box-sizing: border-box;
          }

          .transaction-select select {
            flex: 1;
          }

          .transaction-tabs {
            width: 100%;
          }

          .transaction-tab {
            flex: 1;
          }

          .transactions-toolbar {
            padding: 14px;
          }

          .transactions-table th,
          .transactions-table td {
            padding-left: 14px;

            padding-right: 14px;
          }

        }


        @media (max-width: 520px) {

          .transactions-header {
            gap: 12px;
          }

          .transactions-heading p {
            font-size: 9px;
          }

          .add-transaction-btn {
            width: 42px;

            height: 42px;

            padding: 0;

            border-radius: 11px;

            font-size: 0;
          }

          .add-transaction-btn svg {
            width: 17px;

            height: 17px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .payment-method-grid {
            grid-template-columns:
              repeat(2, 1fr);
          }

          .transaction-modal-overlay {
            align-items: flex-end;

            padding: 0;
          }

          .transaction-modal {
            max-width: none;

            max-height: 94vh;

            border-radius:
              22px 22px 0 0;
          }

          .modal-header {
            padding: 19px;
          }

          .transaction-form {
            padding: 19px;
          }

        }


        /* =====================================================
           TRANSACTION MODAL - FINAL GOALS STYLE
           Visual-only override. Existing transaction logic is
           intentionally unchanged.
        ===================================================== */

        .transaction-modal-overlay {
          position: fixed !important;
          inset: 0 !important;
          z-index: 9999 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 20px !important;
          background: rgba(15, 23, 42, 0.58) !important;
          backdrop-filter: blur(9px) !important;
          -webkit-backdrop-filter: blur(9px) !important;
        }

        .transaction-modal {
          width: min(100%, 560px) !important;
          max-height: min(820px, 90vh) !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
          border-radius: 18px !important;
          background: #ffffff !important;
          border: 1px solid #e5e7eb !important;
          box-shadow: 0 24px 70px rgba(15, 23, 42, 0.22) !important;
          color: #172033 !important;
        }

        .transaction-modal::before {
          content: none !important;
        }

        .transaction-modal .modal-header {
          padding: 19px 20px 15px !important;
          border-bottom: 1px solid #edf0f5 !important;
          background: #ffffff !important;
        }

        .transaction-modal .modal-header h2 {
          margin: 0 !important;
          color: #182238 !important;
          font-size: 17px !important;
          line-height: 1.25 !important;
          font-weight: 800 !important;
          letter-spacing: -0.3px !important;
        }

        .transaction-modal .modal-header p {
          margin: 4px 0 0 !important;
          color: #8a96aa !important;
          font-size: 9px !important;
          line-height: 1.45 !important;
        }

        .transaction-modal .modal-close {
          width: 30px !important;
          height: 30px !important;
          border: 0 !important;
          border-radius: 8px !important;
          background: transparent !important;
          color: #7890b1 !important;
        }

        .transaction-modal .modal-close:hover {
          background: #f2f5fa !important;
          color: #52627b !important;
          border: 0 !important;
          transform: none !important;
        }

        .transaction-modal .transaction-form {
          padding: 17px 20px 19px !important;
          background: #ffffff !important;
        }

        .transaction-modal .form-group {
          margin-bottom: 13px !important;
        }

        .transaction-modal .form-group label {
          margin-bottom: 6px !important;
          color: #53627a !important;
          font-size: 9px !important;
          line-height: 1.2 !important;
          font-weight: 750 !important;
        }

        .transaction-modal .form-input {
          height: 38px !important;
          padding: 0 11px !important;
          border: 1px solid #dfe5ee !important;
          border-radius: 9px !important;
          background: #f9fafc !important;
          color: #253047 !important;
          font-size: 10px !important;
          box-shadow: none !important;
        }

        .transaction-modal .form-input::placeholder {
          color: #a0a9b8 !important;
        }

        .transaction-modal .form-input:hover {
          border-color: #cdd6e4 !important;
          background: #ffffff !important;
        }

        .transaction-modal .form-input:focus {
          border-color: #7b8ff2 !important;
          background: #ffffff !important;
          box-shadow: 0 0 0 3px rgba(91, 103, 231, 0.08) !important;
        }

        .transaction-modal .form-grid {
          grid-template-columns: 1fr 1fr !important;
          gap: 12px !important;
        }

        .transaction-modal .type-selector {
          grid-template-columns: 1fr 1fr !important;
          gap: 10px !important;
        }

        .transaction-modal .type-option {
          height: 43px !important;
          border: 1px solid #dfe5ee !important;
          border-radius: 10px !important;
          background: #f9fafc !important;
          color: #66748a !important;
          font-size: 10px !important;
          font-weight: 750 !important;
          box-shadow: none !important;
          transform: none !important;
        }

        .transaction-modal .type-option:hover {
          border-color: #bfc9db !important;
          background: #f5f7fb !important;
          color: #42506a !important;
          transform: none !important;
        }

        .transaction-modal .type-option.active.income {
          border-color: #a9e5d5 !important;
          background: #f0fcf8 !important;
          color: #16a681 !important;
          box-shadow: none !important;
        }

        .transaction-modal .type-option.active.expense {
          border-color: #f0bfd0 !important;
          background: #fff4f7 !important;
          color: #e34d70 !important;
          box-shadow: none !important;
        }

        .transaction-modal .date-input-wrapper svg {
          left: 11px !important;
          color: #7183d9 !important;
        }

        .transaction-modal .date-input-wrapper .form-input {
          padding-left: 34px !important;
        }

        .transaction-modal .payment-method-grid {
          grid-template-columns: repeat(3, 1fr) !important;
          gap: 8px !important;
        }

        .transaction-modal .payment-option {
          min-height: 39px !important;
          padding: 6px 7px !important;
          border: 1px solid #dfe5ee !important;
          border-radius: 9px !important;
          background: #f9fafc !important;
          color: #65738a !important;
          font-size: 8px !important;
          font-weight: 700 !important;
          box-shadow: none !important;
          transform: none !important;
        }

        .transaction-modal .payment-option:hover {
          border-color: #c4cde0 !important;
          background: #f5f7fb !important;
          color: #46546c !important;
          transform: none !important;
        }

        .transaction-modal .payment-option.active {
          border-color: #b8c1f5 !important;
          background: #f2f4ff !important;
          color: #5869d9 !important;
          box-shadow: none !important;
        }

        .transaction-modal .transaction-error {
          border-radius: 8px !important;
          font-size: 9px !important;
        }

        .transaction-modal .modal-actions {
          margin-top: 2px !important;
          padding-top: 12px !important;
          border-top: 1px solid #edf0f5 !important;
          gap: 8px !important;
        }

        .transaction-modal .modal-cancel {
          min-height: 36px !important;
          padding: 0 14px !important;
          border: 1px solid #dfe5ee !important;
          border-radius: 8px !important;
          background: #ffffff !important;
          color: #68768c !important;
          font-size: 9px !important;
          font-weight: 700 !important;
        }

        .transaction-modal .modal-cancel:hover {
          background: #f7f8fb !important;
          color: #44526a !important;
        }

        .transaction-modal .modal-save {
          min-height: 36px !important;
          min-width: 116px !important;
          padding: 0 14px !important;
          border: 0 !important;
          border-radius: 8px !important;
          background: linear-gradient(135deg, #4d83f4, #7658e9) !important;
          color: #ffffff !important;
          font-size: 9px !important;
          font-weight: 750 !important;
          box-shadow: 0 6px 16px rgba(88, 101, 221, 0.18) !important;
        }

        .transaction-modal .modal-save:hover {
          transform: translateY(-1px) !important;
          box-shadow: 0 8px 20px rgba(88, 101, 221, 0.24) !important;
        }

        /* =====================================================
           DARK MODE - MATCH GOALS MODAL
           Light mode is intentionally untouched.
        ===================================================== */

        .transaction-modal-dark {
          background: #0b1b31 !important;
          border-color: #294361 !important;
          color: #eef4ff !important;
          box-shadow: 0 28px 80px rgba(0, 0, 0, 0.52) !important;
        }

        .transaction-modal-dark .modal-header,
        .transaction-modal-dark .transaction-form {
          background: #0b1b31 !important;
        }

        .transaction-modal-dark .modal-header {
          border-bottom-color: #213a58 !important;
        }

        .transaction-modal-dark .modal-header h2 {
          color: #f2f6ff !important;
        }

        .transaction-modal-dark .modal-header p,
        .transaction-modal-dark .form-group label {
          color: #8fa2bd !important;
        }

        .transaction-modal-dark .modal-close {
          color: #7690b2 !important;
        }

        .transaction-modal-dark .modal-close:hover {
          background: #132944 !important;
          color: #a9bdd8 !important;
        }

        .transaction-modal-dark .form-input,
        .transaction-modal-dark .type-option,
        .transaction-modal-dark .payment-option {
          background: #0b1b31 !important;
          border-color: #294361 !important;
          color: #e5edf9 !important;
        }

        .transaction-modal-dark .form-input::placeholder {
          color: #70839e !important;
        }

        .transaction-modal-dark .form-input:hover,
        .transaction-modal-dark .type-option:hover,
        .transaction-modal-dark .payment-option:hover {
          background: #10243c !important;
          border-color: #365579 !important;
          color: #edf4ff !important;
        }

        .transaction-modal-dark .form-input:focus {
          background: #10243c !important;
          border-color: #7184e8 !important;
          box-shadow: 0 0 0 3px rgba(113, 132, 232, 0.10) !important;
        }

        .transaction-modal-dark .type-option.active.income {
          background: #0c2a29 !important;
          border-color: #2b8173 !important;
          color: #45c9ad !important;
        }

        .transaction-modal-dark .type-option.active.expense {
          background: #2a1725 !important;
          border-color: #7f3b58 !important;
          color: #f07898 !important;
        }

        .transaction-modal-dark .payment-option.active {
          background: #17264d !important;
          border-color: #6678dd !important;
          color: #9ba9ff !important;
        }

        .transaction-modal-dark .modal-actions {
          border-top-color: #213a58 !important;
        }

        .transaction-modal-dark .modal-cancel {
          background: #0b1b31 !important;
          border-color: #294361 !important;
          color: #9caec5 !important;
        }

        .transaction-modal-dark .modal-cancel:hover {
          background: #10243c !important;
          border-color: #365579 !important;
          color: #e5edf9 !important;
        }

        @media (max-width: 600px) {
          .transaction-modal-overlay {
            padding: 12px !important;
          }

          .transaction-modal {
            width: 100% !important;
            max-height: 94vh !important;
            border-radius: 16px !important;
          }

          .transaction-modal .modal-header,
          .transaction-modal .transaction-form {
            padding-left: 17px !important;
            padding-right: 17px !important;
          }
        }

        @media (max-width: 480px) {
          .transaction-modal-overlay {
            align-items: flex-end !important;
            padding: 0 !important;
          }

          .transaction-modal {
            max-height: 94vh !important;
            border-radius: 16px 16px 0 0 !important;
          }

          .transaction-modal .form-grid {
            grid-template-columns: 1fr !important;
            gap: 0 !important;
          }

          .transaction-modal .payment-method-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }

      `}</style>


      {/* ======================================================
          PAGE
      ====================================================== */}

      <div
        className={`transactions-page ${
          theme === "dark"
            ? "theme-dark"
            : "theme-light"
        }`}
      >


        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="transactions-header">

          <div className="transactions-heading">

            <h1>
              Transactions
            </h1>

            <p>
              Track and manage every movement
              of your money.
            </p>

          </div>


          <button
            type="button"
            className="add-transaction-btn"
            onClick={openAddModal}
          >
            <Plus size={15} />

            <span>
              Add Transaction
            </span>
          </button>

        </div>


        {/* ====================================================
            ERROR
        ==================================================== */}

        {error && !showModal && (
          <div className="transaction-error">

            <AlertCircle size={14} />

            <span>
              {error}
            </span>

            <button
              type="button"
              className="retry-btn"
              onClick={fetchTransactions}
            >
              <RefreshCw size={11} />

              Retry
            </button>

          </div>
        )}


        {/* ====================================================
            SUMMARY
        ==================================================== */}

        <section className="transaction-summary">


          {/* BALANCE */}

          <div
            className="
              summary-card
              balance-card
            "
          >

            <div className="summary-card-top">

              <span className="summary-label">
                Net Balance
              </span>

              <div
                className="
                  summary-icon
                  balance
                "
              >
                <Wallet size={17} />
              </div>

            </div>

            <strong className="summary-amount">

              {formatCurrency(
                balance
              )}

            </strong>

          </div>


          {/* INCOME */}

          <div
            className="
              summary-card
              income-card
            "
          >

            <div className="summary-card-top">

              <span className="summary-label">
                Total Income
              </span>

              <div
                className="
                  summary-icon
                  income
                "
              >
                <ArrowDownLeft
                  size={17}
                />
              </div>

            </div>

            <strong className="summary-amount">

              {formatCurrency(
                totalIncome
              )}

            </strong>

          </div>


          {/* EXPENSE */}

          <div
            className="
              summary-card
              expense-card
            "
          >

            <div className="summary-card-top">

              <span className="summary-label">
                Total Expenses
              </span>

              <div
                className="
                  summary-icon
                  expense
                "
              >
                <ArrowUpRight
                  size={17}
                />
              </div>

            </div>

            <strong className="summary-amount">

              {formatCurrency(
                totalExpense
              )}

            </strong>

          </div>

        </section>


        {/* ====================================================
            MAIN TRANSACTIONS CARD
        ==================================================== */}

        <section className="transactions-container">


          {/* TOOLBAR */}

          <div className="transactions-toolbar">

            <div className="transactions-toolbar-top">


              {/* TABS */}

              <div className="transaction-tabs">

                <button
                  type="button"
                  className={`
                    transaction-tab
                    ${
                      activeTab === "all"
                        ? "active"
                        : ""
                    }
                  `}
                  onClick={() =>
                    setActiveTab("all")
                  }
                >
                  All
                </button>


                <button
                  type="button"
                  className={`
                    transaction-tab
                    income-tab
                    ${
                      activeTab === "income"
                        ? "active"
                        : ""
                    }
                  `}
                  onClick={() =>
                    setActiveTab("income")
                  }
                >
                  Income
                </button>


                <button
                  type="button"
                  className={`
                    transaction-tab
                    expense-tab
                    ${
                      activeTab === "expense"
                        ? "active"
                        : ""
                    }
                  `}
                  onClick={() =>
                    setActiveTab("expense")
                  }
                >
                  Expenses
                </button>

              </div>


              {/* FILTERS */}

              <div className="transaction-filters">


                {/* SEARCH */}

                <div className="transaction-search">

                  <Search size={14} />

                  <input
                    type="text"
                    placeholder="
                      Search transactions...
                    "
                    value={search}
                    onChange={(e) =>
                      setSearch(
                        e.target.value
                      )
                    }
                  />

                </div>


                {/* CATEGORY */}

                <div className="transaction-select">

                  <SlidersHorizontal
                    size={13}
                  />

                  <select
                    value={
                      categoryFilter
                    }
                    onChange={(e) =>
                      setCategoryFilter(
                        e.target.value
                      )
                    }
                  >

                    <option>
                      All Categories
                    </option>

                    {categories.map(
                      (item) => (
                        <option
                          key={item}
                          value={item}
                        >
                          {item}
                        </option>
                      )
                    )}

                  </select>

                  <ChevronDown
                    className="
                      filter-chevron
                    "
                    size={13}
                  />

                </div>

              </div>

            </div>

          </div>


          {/* ==================================================
              CONTENT
          ================================================== */}

          {loading ? (

            <div
              className="
                transactions-loading
              "
            >

              <Loader2
                size={27}
                className="
                  loading-spinner
                "
              />

              <span>
                Loading your transactions...
              </span>

            </div>

          ) : filteredTransactions.length >
            0 ? (

            <div
              className="
                transactions-table-wrapper
              "
            >

              <table
                className="
                  transactions-table
                "
              >

                <thead>

                  <tr>

                    <th>
                      Transaction
                    </th>

                    <th>
                      Category
                    </th>

                    <th>
                      Date
                    </th>

                    <th>
                      Payment
                    </th>

                    <th>
                      Type
                    </th>

                    <th>
                      Amount
                    </th>

                    <th>
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {filteredTransactions.map(
                    (transaction) => {

                      const Icon =
                        getCategoryIcon(
                          transaction.category,
                          transaction.type
                        );


                      let iconClass =
                        "";


                      if (
                        transaction.type ===
                        "income"
                      ) {
                        iconClass =
                          "income";
                      } else if (
                        transaction.category ===
                        "Food & Dining"
                      ) {
                        iconClass =
                          "food";
                      } else if (
                        transaction.category ===
                        "Bills"
                      ) {
                        iconClass =
                          "bill";
                      } else if (
                        transaction.category ===
                        "Travel"
                      ) {
                        iconClass =
                          "travel";
                      } else if (
                        transaction.category ===
                        "Health"
                      ) {
                        iconClass =
                          "health";
                      } else if (
                        transaction.category ===
                        "Education"
                      ) {
                        iconClass =
                          "education";
                      }


                      const payment =
                        paymentMethods.find(
                          (item) =>
                            item.value ===
                            transaction.paymentMethod
                        );


                      const PaymentIcon =
                        payment?.icon ||
                        CircleDollarSign;


                      return (

                        <tr
                          key={
                            transaction._id
                          }
                          className={
                            transaction.type ===
                            "income"
                              ? "income-row"
                              : "expense-row"
                          }
                        >


                          {/* TRANSACTION */}

                          <td>

                            <div
                              className={`
                                transaction-name
                                ${iconClass}
                              `}
                            >

                              <div
                                className="
                                  transaction-list-icon
                                "
                              >

                                <Icon
                                  size={17}
                                />

                              </div>


                              <div
                                className="
                                  transaction-title
                                "
                              >

                                <strong>
                                  {
                                    transaction.description ||
                                    transaction.category
                                  }
                                </strong>

                                <span>
                                  {transaction.category}
                                </span>

                              </div>

                            </div>

                          </td>


                          {/* CATEGORY */}

                          <td>

                            <span
                              className="
                                category-badge
                              "
                            >
                              {
                                transaction.category
                              }
                            </span>

                          </td>


                          {/* DATE */}

                          <td>

                            <div
                              className="
                                transaction-date
                              "
                            >

                              <strong>
                                {formatDate(
                                  transaction.date
                                )}
                              </strong>

                              <span>
                                {formatTime(
                                  transaction.date
                                )}
                              </span>

                            </div>

                          </td>


                          {/* PAYMENT */}

                          <td>

                            <span
                              className="
                                payment-method
                              "
                            >

                              <PaymentIcon
                                size={12}
                              />

                              {
                                payment?.label ||
                                "Other"
                              }

                            </span>

                          </td>


                          {/* TYPE */}

                          <td>

                            <span
                              className={`
                                type-badge
                                ${transaction.type}
                              `}
                            >

                              {transaction.type ===
                              "income" ? (
                                <>
                                  <ArrowDownLeft
                                    size={11}
                                  />

                                  Income
                                </>
                              ) : (
                                <>
                                  <ArrowUpRight
                                    size={11}
                                  />

                                  Expense
                                </>
                              )}

                            </span>

                          </td>


                          {/* AMOUNT */}

                          <td
                            className={`
                              amount-cell
                              ${transaction.type}
                            `}
                          >

                            {transaction.type ===
                            "income"
                              ? "+"
                              : "-"}

                            {formatCurrency(
                              transaction.amount
                            )}

                          </td>


                          {/* ACTIONS */}

                          <td
                            className="
                              action-cell
                            "
                          >

                            <button
                              type="button"
                              className="
                                more-btn
                              "
                              onClick={() =>
                                setMenuId(
                                  menuId ===
                                    transaction._id
                                    ? null
                                    : transaction._id
                                )
                              }
                            >

                              <MoreHorizontal
                                size={16}
                              />

                            </button>


                            {menuId ===
                              transaction._id && (

                              <div
                                className="
                                  action-menu
                                "
                              >

                                <button
                                  type="button"
                                  onClick={() =>
                                    openEditModal(
                                      transaction
                                    )
                                  }
                                >

                                  <Pencil
                                    size={12}
                                  />

                                  Edit

                                </button>


                                <button
                                  type="button"
                                  className="delete"
                                  onClick={() =>
                                    requestDeleteTransaction(
                                      transaction
                                    )
                                  }
                                >

                                  <Trash2
                                    size={12}
                                  />

                                  Delete

                                </button>

                              </div>

                            )}

                          </td>

                        </tr>

                      );
                    }
                  )}

                </tbody>

              </table>

            </div>

          ) : (

            <div
              className="
                empty-transactions
              "
            >

              <div
                className="
                  empty-icon
                "
              >

                <Wallet size={26} />

              </div>


              <h3>
                No transactions found
              </h3>


              <p>
                {search ||
                categoryFilter !==
                  "All Categories" ||
                activeTab !== "all"
                  ? "Try changing your filters."
                  : "Start tracking your money by adding your first transaction."}
              </p>


              {!search &&
                categoryFilter ===
                  "All Categories" &&
                activeTab === "all" && (

                <button
                  type="button"
                  className="
                    empty-add-btn
                  "
                  onClick={
                    openAddModal
                  }
                >

                  <Plus size={12} />

                  Add Transaction

                </button>

              )}

            </div>

          )}

        </section>

      </div>


      {/* ======================================================
          MODAL
      ====================================================== */}

      {showModal && (

        <TransactionModal
          theme={theme}
          transaction={
            editingTransaction
          }
          saving={saving}
          error={error}
          onClose={
            closeModal
          }
          onSave={
            saveTransaction
          }
        />

      )}

      {deleteTarget && (
        <DeleteConfirmModal
          theme={theme}
          transaction={deleteTarget}
          deleting={saving}
          onCancel={closeDeleteModal}
          onConfirm={deleteTransaction}
        />
      )}

    </>
  );
}


/* ============================================================
   DELETE CONFIRMATION MODAL
   Custom modal instead of browser window.confirm().
============================================================ */

function DeleteConfirmModal({
  theme,
  transaction,
  deleting,
  onCancel,
  onConfirm,
}) {
  const isDark = theme === "dark";

  return (
    <div
      className="finova-delete-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !deleting
        ) {
          onCancel();
        }
      }}
    >
      <div
        className={`finova-delete-modal ${
          isDark ? "dark" : ""
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-transaction-title"
      >
        <div className="finova-delete-icon">
          <Trash2 size={22} />
        </div>

        <div className="finova-delete-content">
          <h3 id="delete-transaction-title">
            Delete transaction?
          </h3>

          <p>
            This transaction will be permanently removed
            from your Finova account.
          </p>

          <div className="finova-delete-preview">
            <div>
              <strong>
                {transaction?.description?.trim() ||
                  transaction?.category ||
                  "Transaction"}
              </strong>
              <span>
                {formatDate(
                  transaction?.date
                )}
                {transaction?.paymentMethod
                  ? ` • ${transaction.paymentMethod}`
                  : ""}
              </span>
            </div>

            <strong
              className={
                transaction?.type === "income"
                  ? "income"
                  : "expense"
              }
            >
              {transaction?.type === "income"
                ? "+"
                : "−"}
              {formatCurrency(
                transaction?.amount
              )}
            </strong>
          </div>
        </div>

        <div className="finova-delete-actions">
          <button
            type="button"
            className="finova-delete-cancel"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="finova-delete-confirm"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <Loader2
                  size={15}
                  className="button-spinner"
                />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={15} />
                Delete Transaction
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`
        .finova-delete-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(8, 14, 30, 0.58);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          animation: finovaDeleteFade 0.18s ease-out;
        }

        .finova-delete-modal {
          width: min(460px, 100%);
          border: 1px solid #e2e7f3;
          border-radius: 22px;
          padding: 25px;
          background: #ffffff;
          color: #111a33;
          box-shadow: 0 28px 90px rgba(25, 35, 75, 0.24);
          animation: finovaDeleteScale 0.2s ease-out;
        }

        .finova-delete-modal.dark {
          border-color: #203b61;
          background: #0c1b31;
          color: #f5f8ff;
          box-shadow: 0 30px 90px rgba(0, 0, 0, 0.5);
        }

        .finova-delete-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          margin-bottom: 17px;
          border-radius: 15px;
          color: #ff4f70;
          background: rgba(255, 79, 112, 0.12);
          border: 1px solid rgba(255, 79, 112, 0.18);
        }

        .finova-delete-content h3 {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.3px;
        }

        .finova-delete-content p {
          margin: 8px 0 17px;
          color: #66728d;
          font-size: 12px;
          line-height: 1.6;
        }

        .finova-delete-modal.dark .finova-delete-content p {
          color: #8da7ca;
        }

        .finova-delete-preview {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 14px;
          border: 1px solid #e2e7f3;
          border-radius: 14px;
          background: #f8f9ff;
        }

        .finova-delete-modal.dark .finova-delete-preview {
          border-color: #203b61;
          background: #101f37;
        }

        .finova-delete-preview > div {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .finova-delete-preview strong {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 12px;
          font-weight: 750;
        }

        .finova-delete-preview span {
          color: #8a96ac;
          font-size: 10px;
        }

        .finova-delete-preview > strong.income {
          color: #00b889;
        }

        .finova-delete-preview > strong.expense {
          color: #ff4f70;
        }

        .finova-delete-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 20px;
        }

        .finova-delete-actions button {
          min-height: 40px;
          border-radius: 11px;
          padding: 0 14px;
          border: 1px solid transparent;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          transition: 0.18s ease;
        }

        .finova-delete-actions button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .finova-delete-cancel {
          color: #55627b;
          background: #f1f4fa;
          border-color: #e0e5ef !important;
        }

        .finova-delete-cancel:hover:not(:disabled) {
          background: #e8edf6;
        }

        .finova-delete-modal.dark .finova-delete-cancel {
          color: #c1cee2;
          background: #152842;
          border-color: #294565 !important;
        }

        .finova-delete-modal.dark .finova-delete-cancel:hover:not(:disabled) {
          background: #1b3453;
        }

        .finova-delete-confirm {
          color: #ffffff;
          background: linear-gradient(135deg, #ff4f70, #e93662);
          box-shadow: 0 8px 22px rgba(255, 65, 100, 0.22);
        }

        .finova-delete-confirm:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 11px 28px rgba(255, 65, 100, 0.3);
        }

        @keyframes finovaDeleteFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes finovaDeleteScale {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 520px) {
          .finova-delete-modal {
            padding: 20px;
            border-radius: 18px;
          }

          .finova-delete-actions {
            flex-direction: column-reverse;
          }

          .finova-delete-actions button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}


/* ============================================================
   TRANSACTION MODAL
============================================================ */

function TransactionModal({
  theme,
  transaction,
  saving,
  error,
  onClose,
  onSave,
}) {

  const [form, setForm] =
    useState(() => {

      if (!transaction) {
        return getInitialForm();
      }

      return {
        type:
          transaction.type ||
          "expense",

        amount:
          transaction.amount ||
          "",

        category:
          transaction.type ===
          "income"
            ? "Food & Dining"
            : transaction.category ||
              "Food & Dining",

        description:
          transaction.description ||
          "",

        paymentMethod:
          transaction.paymentMethod ||
          "other",

        date:
          getInputDate(
            transaction.date
          ),
      };
    });


  /* ==========================================================
     UPDATE FORM
  ========================================================== */

  const updateField = (
    field,
    value
  ) => {
    setForm(
      (current) => ({
        ...current,
        [field]: value,
      })
    );
  };


  /* ==========================================================
     CHANGE TYPE
  ========================================================== */

  const changeType = (
    type
  ) => {
    setForm(
      (current) => ({
        ...current,

        type,

        category:
          type === "income"
            ? "Food & Dining"
            : current.category ===
                "Income"
              ? "Food & Dining"
              : current.category,
      })
    );
  };


  /* ==========================================================
     SUBMIT
  ========================================================== */

  const handleSubmit = (
    event
  ) => {
    event.preventDefault();

    const amount =
      Number(form.amount);


    if (
      !form.amount ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return;
    }


    if (
      !form.category &&
      form.type !== "income"
    ) {
      return;
    }


    onSave(form);
  };


  return (

    <div
      className="
        transaction-modal-overlay
      "
      onMouseDown={(event) => {

        if (
          event.target ===
          event.currentTarget &&
          !saving
        ) {
          onClose();
        }

      }}
    >

      <div
        className={`transaction-modal ${
          theme === "dark"
            ? "transaction-modal-dark"
            : ""
        }`}
      >


        {/* ==================================================
            HEADER
        ================================================== */}

        <div
          className="
            modal-header
          "
        >

          <div>

            <h2>
              {transaction
                ? "Edit Transaction"
                : "Add Transaction"}
            </h2>

            <p>
              Keep your financial records
              organized and up to date.
            </p>

          </div>


          <button
            type="button"
            className="
              modal-close
            "
            onClick={onClose}
            disabled={saving}
          >

            <X size={16} />

          </button>

        </div>


        {/* ==================================================
            FORM
        ================================================== */}

        <form
          className="
            transaction-form
          "
          onSubmit={
            handleSubmit
          }
        >


          {/* API ERROR */}

          {error && (
            <div
              className="
                transaction-error
              "
            >

              <AlertCircle
                size={14}
              />

              <span>
                {error}
              </span>

            </div>
          )}


          {/* =================================================
              TYPE
          ================================================= */}

          <div
            className="
              form-group
            "
          >

            <label>
              Transaction Type
            </label>


            <div
              className="
                type-selector
              "
            >

              <button
                type="button"
                className={`
                  type-option
                  ${
                    form.type ===
                    "income"
                      ? "active income"
                      : ""
                  }
                `}
                onClick={() =>
                  changeType(
                    "income"
                  )
                }
                disabled={saving}
              >

                <ArrowDownLeft
                  size={15}
                />

                Income

              </button>


              <button
                type="button"
                className={`
                  type-option
                  ${
                    form.type ===
                    "expense"
                      ? "active expense"
                      : ""
                  }
                `}
                onClick={() =>
                  changeType(
                    "expense"
                  )
                }
                disabled={saving}
              >

                <ArrowUpRight
                  size={15}
                />

                Expense

              </button>

            </div>

          </div>


          {/* =================================================
              DESCRIPTION
          ================================================= */}

          <div
            className="
              form-group
            "
          >

            <label>
              Transaction Name / Description
            </label>

            <input
              className="
                form-input
              "
              type="text"
              maxLength={200}
              placeholder="
                e.g. Grocery Shopping
              "
              value={
                form.description
              }
              onChange={(event) =>
                updateField(
                  "description",
                  event.target.value
                )
              }
              disabled={saving}
            />

          </div>


          {/* =================================================
              AMOUNT + CATEGORY
          ================================================= */}

          <div
            className="
              form-grid
            "
          >


            {/* AMOUNT */}

            <div
              className="
                form-group
              "
            >

              <label>
                Amount
              </label>

              <input
                className="
                  form-input
                "
                type="number"
                min="1"
                step="0.01"
                placeholder="
                  ₹ 0
                "
                value={
                  form.amount
                }
                onChange={(event) =>
                  updateField(
                    "amount",
                    event.target.value
                  )
                }
                required
                disabled={saving}
              />

            </div>


            {/* CATEGORY */}

            <div
              className="
                form-group
              "
            >

              <label>
                Category
              </label>

              <select
                className="
                  form-input
                "
                value={
                  form.category
                }
                disabled={
                  saving ||
                  form.type ===
                    "income"
                }
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target.value
                  )
                }
              >

                {form.type ===
                "expense" ? (
                  categories.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    )
                  )
                ) : (
                  <option value="Food & Dining">
                    Income
                  </option>
                )}

              </select>

            </div>

          </div>


          {/* =================================================
              DATE
          ================================================= */}

          <div
            className="
              form-grid
            "
          >

            <div
              className="
                form-group
              "
            >

              <label>
                Date
              </label>

              <div
                className="
                  date-input-wrapper
                "
              >

                <CalendarDays
                  size={14}
                />

                <input
                  className="
                    form-input
                  "
                  type="date"
                  value={
                    form.date
                  }
                  onChange={(event) =>
                    updateField(
                      "date",
                      event.target.value
                    )
                  }
                  required
                  disabled={saving}
                />

              </div>

            </div>


            {/* PAYMENT */}

            <div
              className="
                form-group
              "
            >

              <label>
                Payment Method
              </label>

              <select
                className="
                  form-input
                "
                value={
                  form.paymentMethod
                }
                onChange={(event) =>
                  updateField(
                    "paymentMethod",
                    event.target.value
                  )
                }
                disabled={saving}
              >

                {paymentMethods.map(
                  (item) => (
                    <option
                      key={
                        item.value
                      }
                      value={
                        item.value
                      }
                    >
                      {item.label}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>


          {/* =================================================
              PAYMENT QUICK SELECT
          ================================================= */}

          <div
            className="
              form-group
            "
          >

            <label>
              Quick Payment Selection
            </label>

            <div
              className="
                payment-method-grid
              "
            >

              {paymentMethods.map(
                (item) => {

                  const PaymentIcon =
                    item.icon;

                  return (

                    <button
                      key={
                        item.value
                      }
                      type="button"
                      className={`
                        payment-option
                        ${
                          form.paymentMethod ===
                          item.value
                            ? "active"
                            : ""
                        }
                      `}
                      onClick={() =>
                        updateField(
                          "paymentMethod",
                          item.value
                        )
                      }
                      disabled={
                        saving
                      }
                    >

                      <PaymentIcon
                        size={13}
                      />

                      {item.label}

                    </button>

                  );
                }
              )}

            </div>

          </div>


          {/* =================================================
              ACTIONS
          ================================================= */}

          <div
            className="
              modal-actions
            "
          >

            <button
              type="button"
              className="
                modal-cancel
              "
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>


            <button
              type="submit"
              className="
                modal-save
              "
              disabled={
                saving
              }
            >

              {saving ? (
                <>
                  <Loader2
                    size={13}
                    className="
                      button-spinner
                    "
                  />

                  Saving...
                </>
              ) : (
                <>
                  <Check
                    size={13}
                  />

                  {transaction
                    ? "Save Changes"
                    : "Add Transaction"}
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}


export default Transactions;