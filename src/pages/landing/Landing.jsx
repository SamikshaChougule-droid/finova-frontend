import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Brain,
  Check,
  ChevronDown,
  CreditCard,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
  PieChart,
  Zap,
  Lock,
  Star,
  CircleDollarSign,
  LineChart,
  Bot,
} from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeFaq, setActiveFaq] = useState(0);

  const scrollToSection = (id) => {
    setMobileMenu(false);

    const element = document.getElementById(id);

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const features = [
    {
      icon: Wallet,
      title: "Smart Expense Tracking",
      description:
        "Track every transaction and understand exactly where your money goes.",
      tag: "Track",
    },
    {
      icon: PieChart,
      title: "Powerful Budgets",
      description:
        "Create flexible budgets and stay ahead of your monthly spending.",
      tag: "Manage",
    },
    {
      icon: Target,
      title: "Financial Goals",
      description:
        "Turn your dreams into measurable goals with smart progress tracking.",
      tag: "Achieve",
    },
    {
      icon: Brain,
      title: "AI Financial Assistant",
      description:
        "Get personalized insights and practical recommendations powered by AI.",
      tag: "AI",
    },
  ];

  const stats = [
    {
      value: "24/7",
      label: "Financial visibility",
    },
    {
      value: "4+",
      label: "Smart finance tools",
    },
    {
      value: "100%",
      label: "Personalized experience",
    },
    {
      value: "1",
      label: "Unified dashboard",
    },
  ];

  const steps = [
    {
      number: "01",
      icon: CreditCard,
      title: "Track",
      description:
        "Add your income and expenses to build a clear picture of your finances.",
    },
    {
      number: "02",
      icon: BarChart3,
      title: "Understand",
      description:
        "See spending patterns, trends, budgets, and financial performance.",
    },
    {
      number: "03",
      icon: Target,
      title: "Improve",
      description:
        "Use AI-powered insights to make smarter decisions and reach your goals.",
    },
  ];

  const faqs = [
    {
      question: "What is Finova?",
      answer:
        "Finova is a smart personal finance platform designed to help you track expenses, manage budgets, set financial goals, analyze your money, and receive AI-powered financial insights.",
    },
    {
      question: "Is Finova suitable for beginners?",
      answer:
        "Yes. Finova is designed to make financial management simple. You can start with basic expense tracking and gradually use budgets, goals, reports, and AI features.",
    },
    {
      question: "Can I track my monthly budget?",
      answer:
        "Yes. You can create category-based budgets, monitor your progress, and identify categories where you are spending more than planned.",
    },
    {
      question: "Does Finova provide AI recommendations?",
      answer:
        "Yes. The AI assistant can analyze your financial activity and provide personalized suggestions based on your spending and goals.",
    },
  ];

  return (
    <div className="finova-landing">
      <style>{`
        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
        }

        .finova-landing {
          width: 100%;
          min-height: 100vh;
          background: #f8f8fb;
          color: #171923;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
          overflow-x: hidden;
        }

        /* ========================================
           COMMON
        ======================================== */

        .landing-container {
          width: min(1180px, calc(100% - 48px));
          margin: 0 auto;
        }

        .section {
          padding: 110px 0;
        }

        .section-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 11px;
          border-radius: 999px;
          background: #eeecff;
          color: #6954ce;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        .section-heading {
          max-width: 680px;
          margin: 18px auto 0;
          text-align: center;
        }

        .section-heading h2 {
          margin: 0;
          font-size: clamp(34px, 4vw, 50px);
          line-height: 1.05;
          letter-spacing: -2px;
          font-weight: 850;
        }

        .section-heading p {
          max-width: 600px;
          margin: 18px auto 0;
          color: #777c8a;
          font-size: 15px;
          line-height: 1.75;
        }

        .purple-text {
          color: #765de0;
        }

        /* ========================================
           NAVBAR
        ======================================== */

        .landing-nav {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 1000;
          padding: 17px 0;
          background: rgba(248, 248, 251, 0.84);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(225, 226, 233, 0.65);
        }

        .nav-inner {
          width: min(1180px, calc(100% - 48px));
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #171923;
          text-decoration: none;
          font-size: 22px;
          font-weight: 850;
          letter-spacing: -0.7px;
        }

        .logo-mark {
          width: 39px;
          height: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          background: #171923;
          color: white;
        }

        .desktop-nav {
          display: flex;
          align-items: center;
          gap: 31px;
          margin-left: 70px;
        }

        .nav-link {
          border: 0;
          padding: 4px 0;
          background: transparent;
          color: #696e7c;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .nav-link:hover {
          color: #171923;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .nav-login {
          padding: 10px 15px;
          color: #555a68;
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
        }

        .nav-register {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 11px 16px;
          border-radius: 11px;
          background: #171923;
          color: white;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
          transition: 0.2s ease;
        }

        .nav-register:hover {
          background: #2b2e3a;
          transform: translateY(-1px);
        }

        .mobile-menu-button {
          display: none;
          width: 40px;
          height: 40px;
          align-items: center;
          justify-content: center;
          border: 1px solid #e2e3e9;
          border-radius: 11px;
          background: white;
          color: #171923;
          cursor: pointer;
        }

        .mobile-menu {
          display: none;
        }

        /* ========================================
           HERO
        ======================================== */

        .hero {
          position: relative;
          padding: 165px 0 95px;
          overflow: hidden;
          background:
            radial-gradient(
              circle at 50% 5%,
              rgba(123, 97, 225, 0.13),
              transparent 32%
            ),
            #f8f8fb;
        }

        .hero::before {
          content: "";
          position: absolute;
          width: 600px;
          height: 600px;
          border: 1px solid rgba(118, 93, 224, 0.07);
          border-radius: 50%;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
        }

        .hero-content {
          position: relative;
          z-index: 2;
          text-align: center;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 13px;
          border: 1px solid #ded9fa;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.8);
          color: #6852cd;
          font-size: 11px;
          font-weight: 800;
          box-shadow: 0 5px 25px rgba(45, 40, 75, 0.05);
        }

        .hero h1 {
          max-width: 920px;
          margin: 25px auto 0;
          font-size: clamp(50px, 7vw, 82px);
          line-height: 0.98;
          letter-spacing: -4.5px;
          font-weight: 900;
        }

        .hero h1 span {
          color: #765de0;
        }

        .hero-description {
          max-width: 650px;
          margin: 25px auto 0;
          color: #737887;
          font-size: 16px;
          line-height: 1.75;
        }

        .hero-actions {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          margin-top: 31px;
        }

        .primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 14px 20px;
          border-radius: 12px;
          background: #171923;
          color: white;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
          box-shadow: 0 10px 30px rgba(23, 25, 35, 0.13);
          transition: 0.2s ease;
        }

        .primary-button:hover {
          background: #292c38;
          transform: translateY(-2px);
        }

        .secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 13px 20px;
          border: 1px solid #dedfe6;
          border-radius: 12px;
          background: white;
          color: #363947;
          text-decoration: none;
          font-size: 13px;
          font-weight: 750;
          transition: 0.2s ease;
        }

        .secondary-button:hover {
          border-color: #c9c6dc;
          transform: translateY(-2px);
        }

        .hero-trust {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          margin-top: 22px;
          color: #999eaa;
          font-size: 11px;
        }

        .hero-dashboard {
          position: relative;
          z-index: 3;
          width: min(1000px, 100%);
          margin: 70px auto 0;
          padding: 10px;
          border: 1px solid #dedfe7;
          border-radius: 25px;
          background: rgba(255, 255, 255, 0.7);
          box-shadow:
            0 35px 90px rgba(35, 32, 62, 0.12),
            0 5px 20px rgba(35, 32, 62, 0.05);
        }

        .dashboard-window {
          overflow: hidden;
          border: 1px solid #e5e5eb;
          border-radius: 18px;
          background: white;
        }

        .window-header {
          height: 48px;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 0 17px;
          border-bottom: 1px solid #ededf1;
          background: #fbfbfc;
        }

        .window-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #d8d9df;
        }

        .window-body {
          display: grid;
          grid-template-columns: 185px 1fr;
          min-height: 425px;
        }

        .mock-sidebar {
          padding: 20px 13px;
          border-right: 1px solid #ededf1;
          background: #fafafd;
        }

        .mock-sidebar-logo {
          display: flex;
          align-items: center;
          gap: 7px;
          margin: 0 7px 24px;
          font-size: 13px;
          font-weight: 850;
        }

        .mock-sidebar-icon {
          width: 25px;
          height: 25px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #171923;
          color: white;
        }

        .mock-menu-item {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 4px 0;
          padding: 9px;
          border-radius: 8px;
          color: #8a8f9c;
          font-size: 10px;
          font-weight: 650;
        }

        .mock-menu-item.active {
          background: #eeecff;
          color: #6650cc;
          font-weight: 800;
        }

        .mock-main {
          padding: 24px;
          background: #fff;
        }

        .mock-main-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .mock-title {
          text-align: left;
        }

        .mock-title-small {
          color: #9b9fab;
          font-size: 9px;
        }

        .mock-title-large {
          margin-top: 4px;
          font-size: 18px;
          font-weight: 850;
        }

        .mock-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: #eae7ff;
        }

        .mock-balance-grid {
          display: grid;
          grid-template-columns: 1.4fr 1fr 1fr;
          gap: 10px;
        }

        .mock-card {
          padding: 15px;
          border: 1px solid #ececf1;
          border-radius: 12px;
          background: white;
          text-align: left;
        }

        .mock-card.dark {
          background: #171923;
          border-color: #171923;
          color: white;
        }

        .mock-card-label {
          color: #999daa;
          font-size: 8px;
        }

        .mock-card.dark .mock-card-label {
          color: #9fa4b5;
        }

        .mock-card-value {
          margin-top: 7px;
          font-size: 20px;
          font-weight: 850;
        }

        .mock-card.dark .mock-card-value {
          color: white;
        }

        .mock-chart-area {
          display: grid;
          grid-template-columns: 1.4fr 0.8fr;
          gap: 10px;
          margin-top: 10px;
        }

        .mock-chart {
          height: 185px;
          position: relative;
          padding: 15px;
          border: 1px solid #ececf1;
          border-radius: 12px;
          background: white;
        }

        .mock-chart-title {
          font-size: 10px;
          font-weight: 800;
        }

        .chart-lines {
          height: 120px;
          display: flex;
          align-items: flex-end;
          gap: 9px;
          padding-top: 20px;
        }

        .chart-bar {
          flex: 1;
          min-width: 7px;
          border-radius: 4px 4px 1px 1px;
          background: #dcd7fa;
        }

        .chart-bar.highlight {
          background: #7962dc;
        }

        .mock-side-card {
          height: 185px;
          padding: 15px;
          border: 1px solid #ececf1;
          border-radius: 12px;
          text-align: left;
        }

        .progress-ring {
          width: 85px;
          height: 85px;
          margin: 20px auto 10px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .progress-ring svg {
          position: absolute;
          inset: 0;
          transform: rotate(-90deg);
        }

        .progress-text {
          font-size: 15px;
          font-weight: 850;
        }

        /* ========================================
           STATS
        ======================================== */

        .stats-section {
          padding: 35px 0;
          background: #171923;
          color: white;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
        }

        .stat {
          padding: 10px 25px;
          text-align: center;
          border-right: 1px solid rgba(255,255,255,0.09);
        }

        .stat:last-child {
          border-right: 0;
        }

        .stat-value {
          font-size: 27px;
          font-weight: 850;
          letter-spacing: -1px;
        }

        .stat-label {
          margin-top: 5px;
          color: #9297a7;
          font-size: 10px;
        }

        /* ========================================
           FEATURES
        ======================================== */

        .features-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-top: 55px;
        }

        .feature-card {
          position: relative;
          padding: 25px;
          min-height: 245px;
          border: 1px solid #e5e5eb;
          border-radius: 20px;
          background: white;
          transition: 0.25s ease;
        }

        .feature-card:hover {
          transform: translateY(-6px);
          border-color: #d8d2f7;
          box-shadow: 0 18px 40px rgba(38, 34, 69, 0.08);
        }

        .feature-icon {
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 13px;
          background: #eeecff;
          color: #6d57d2;
        }

        .feature-tag {
          position: absolute;
          right: 18px;
          top: 19px;
          color: #a0a4af;
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .feature-card h3 {
          margin: 25px 0 10px;
          font-size: 16px;
          letter-spacing: -0.3px;
        }

        .feature-card p {
          margin: 0;
          color: #858a97;
          font-size: 12px;
          line-height: 1.7;
        }

        .feature-link {
          position: absolute;
          bottom: 21px;
          left: 25px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #6650cc;
          font-size: 10px;
          font-weight: 800;
        }

        /* ========================================
           AI SECTION
        ======================================== */

        .ai-section {
          background: #171923;
          color: white;
          overflow: hidden;
        }

        .ai-layout {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 75px;
          align-items: center;
        }

        .ai-content .section-label {
          background: rgba(126, 101, 225, 0.16);
          color: #b1a2ff;
        }

        .ai-content h2 {
          margin: 18px 0 0;
          font-size: clamp(35px, 4vw, 51px);
          line-height: 1.04;
          letter-spacing: -2px;
        }

        .ai-content p {
          margin: 20px 0 0;
          max-width: 500px;
          color: #9ca1b0;
          font-size: 14px;
          line-height: 1.8;
        }

        .ai-points {
          display: grid;
          gap: 13px;
          margin-top: 27px;
        }

        .ai-point {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #d4d6df;
          font-size: 12px;
        }

        .ai-check {
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          background: rgba(126, 101, 225, 0.18);
          color: #b3a4ff;
        }

        .ai-interface {
          padding: 10px;
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 23px;
          background: rgba(255,255,255,0.04);
        }

        .ai-window {
          overflow: hidden;
          border-radius: 16px;
          background: #f8f8fb;
          color: #171923;
        }

        .ai-window-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 15px 17px;
          border-bottom: 1px solid #e7e7ed;
          background: white;
        }

        .ai-window-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 850;
        }

        .ai-logo {
          width: 27px;
          height: 27px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #171923;
          color: white;
        }

        .ai-online {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #4c9b78;
          font-size: 9px;
          font-weight: 800;
        }

        .ai-online-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #5db68c;
        }

        .chat-body {
          min-height: 350px;
          padding: 20px;
        }

        .chat-message {
          display: flex;
          gap: 9px;
          margin-bottom: 17px;
        }

        .chat-message.user {
          justify-content: flex-end;
        }

        .chat-avatar {
          width: 27px;
          height: 27px;
          flex: 0 0 27px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          background: #e8e4ff;
          color: #6e57d2;
        }

        .chat-bubble {
          max-width: 75%;
          padding: 11px 13px;
          border-radius: 12px;
          background: white;
          border: 1px solid #e8e8ed;
          color: #676c79;
          font-size: 10px;
          line-height: 1.65;
        }

        .chat-message.user .chat-bubble {
          background: #171923;
          border-color: #171923;
          color: white;
        }

        .chat-insight {
          margin-top: 9px;
          padding: 12px;
          border-radius: 10px;
          background: #f1efff;
          border: 1px solid #e3defd;
        }

        .chat-insight-title {
          color: #624cc8;
          font-size: 9px;
          font-weight: 850;
        }

        .chat-insight p {
          margin: 5px 0 0;
          color: #777084;
          font-size: 9px;
          line-height: 1.55;
        }

        /* ========================================
           WORKFLOW
        ======================================== */

        .workflow-section {
          background: white;
        }

        .workflow-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-top: 55px;
        }

        .workflow-card {
          position: relative;
          padding: 30px;
          border: 1px solid #e8e8ed;
          border-radius: 20px;
          background: #fbfbfc;
        }

        .workflow-number {
          position: absolute;
          top: 22px;
          right: 23px;
          color: #c6c8d0;
          font-size: 11px;
          font-weight: 850;
        }

        .workflow-icon {
          width: 45px;
          height: 45px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 13px;
          background: white;
          border: 1px solid #e7e7ec;
          color: #6c55d0;
        }

        .workflow-card h3 {
          margin: 28px 0 9px;
          font-size: 19px;
        }

        .workflow-card p {
          margin: 0;
          color: #838895;
          font-size: 12px;
          line-height: 1.75;
        }

        /* ========================================
           SECURITY
        ======================================== */

        .security-section {
          padding: 75px 0;
        }

        .security-box {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 25px;
          padding: 28px 32px;
          border: 1px solid #e3e3e9;
          border-radius: 21px;
          background: #f1f1f5;
        }

        .security-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          background: white;
          color: #5f51ad;
        }

        .security-box h3 {
          margin: 0;
          font-size: 15px;
        }

        .security-box p {
          margin: 5px 0 0;
          color: #858995;
          font-size: 11px;
          line-height: 1.5;
        }

        .security-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 12px;
          border-radius: 9px;
          background: white;
          color: #666b77;
          font-size: 10px;
          font-weight: 750;
        }

        /* ========================================
           TESTIMONIAL
        ======================================== */

        .testimonial-section {
          background: #f1f1f5;
        }

        .testimonial-card {
          max-width: 800px;
          margin: 55px auto 0;
          padding: 42px;
          border: 1px solid #e3e3e9;
          border-radius: 22px;
          background: white;
          text-align: center;
        }

        .stars {
          display: flex;
          justify-content: center;
          gap: 4px;
          color: #8068df;
        }

        .testimonial-card blockquote {
          margin: 22px auto;
          color: #353844;
          font-size: 22px;
          line-height: 1.55;
          letter-spacing: -0.5px;
        }

        .testimonial-user {
          color: #8a8e99;
          font-size: 11px;
          font-weight: 700;
        }

        /* ========================================
           FAQ
        ======================================== */

        .faq-section {
          background: white;
        }

        .faq-list {
          max-width: 760px;
          margin: 55px auto 0;
        }

        .faq-item {
          border-bottom: 1px solid #e7e7ec;
        }

        .faq-question {
          width: 100%;
          padding: 21px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border: 0;
          background: transparent;
          color: #282b35;
          text-align: left;
          font-size: 14px;
          font-weight: 750;
          cursor: pointer;
        }

        .faq-question svg {
          color: #858995;
          transition: transform 0.2s ease;
        }

        .faq-question.open svg {
          transform: rotate(180deg);
        }

        .faq-answer {
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.3s ease;
        }

        .faq-answer.open {
          max-height: 180px;
        }

        .faq-answer p {
          margin: 0;
          padding: 0 35px 20px 0;
          color: #858995;
          font-size: 12px;
          line-height: 1.75;
        }

        /* ========================================
           CTA
        ======================================== */

        .cta-section {
          padding: 100px 0;
        }

        .cta-box {
          position: relative;
          overflow: hidden;
          padding: 75px 35px;
          border-radius: 28px;
          background: #171923;
          color: white;
          text-align: center;
        }

        .cta-box::before {
          content: "";
          position: absolute;
          width: 350px;
          height: 350px;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 50%;
          top: -190px;
          left: -90px;
        }

        .cta-box::after {
          content: "";
          position: absolute;
          width: 300px;
          height: 300px;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 50%;
          bottom: -180px;
          right: -70px;
        }

        .cta-content {
          position: relative;
          z-index: 2;
        }

        .cta-box h2 {
          max-width: 700px;
          margin: 0 auto;
          font-size: clamp(35px, 4vw, 53px);
          line-height: 1.05;
          letter-spacing: -2.2px;
        }

        .cta-box p {
          max-width: 560px;
          margin: 18px auto 0;
          color: #9fa4b4;
          font-size: 13px;
          line-height: 1.7;
        }

        .cta-button {
          margin-top: 27px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 20px;
          border-radius: 12px;
          background: white;
          color: #171923;
          text-decoration: none;
          font-size: 12px;
          font-weight: 850;
          transition: 0.2s ease;
        }

        .cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 30px rgba(0,0,0,0.2);
        }

        /* ========================================
           FOOTER
        ======================================== */

        .footer {
          padding: 65px 0 25px;
          background: #111218;
          color: white;
        }

        .footer-top {
          display: grid;
          grid-template-columns: 1.5fr repeat(3, 1fr);
          gap: 55px;
          padding-bottom: 50px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }

        .footer-brand {
          max-width: 300px;
        }

        .footer-logo {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 20px;
          font-weight: 850;
        }

        .footer-logo-mark {
          width: 35px;
          height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: white;
          color: #171923;
        }

        .footer-brand p {
          margin: 17px 0 0;
          color: #777b89;
          font-size: 11px;
          line-height: 1.7;
        }

        .footer-column h4 {
          margin: 0 0 16px;
          color: #d5d7df;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .footer-column button,
        .footer-column a {
          display: block;
          margin: 10px 0;
          padding: 0;
          border: 0;
          background: transparent;
          color: #777b89;
          text-decoration: none;
          font-size: 11px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .footer-column button:hover,
        .footer-column a:hover {
          color: white;
        }

        .footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 23px;
          color: #666a76;
          font-size: 10px;
        }

        .footer-bottom-links {
          display: flex;
          gap: 20px;
        }

        .footer-bottom-links a {
          color: #666a76;
          text-decoration: none;
        }

        /* ========================================
           RESPONSIVE
        ======================================== */

        @media (max-width: 1000px) {
          .desktop-nav {
            gap: 20px;
            margin-left: 20px;
          }

          .features-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .ai-layout {
            gap: 40px;
          }

          .footer-top {
            grid-template-columns: 1.5fr repeat(2, 1fr);
          }
        }

        @media (max-width: 800px) {
          .landing-container,
          .nav-inner {
            width: min(100% - 34px, 1180px);
          }

          .desktop-nav,
          .nav-actions {
            display: none;
          }

          .mobile-menu-button {
            display: flex;
          }

          .mobile-menu {
            position: absolute;
            top: 74px;
            left: 17px;
            right: 17px;
            display: flex;
            flex-direction: column;
            gap: 5px;
            padding: 12px;
            border: 1px solid #e2e3e9;
            border-radius: 16px;
            background: rgba(255,255,255,0.97);
            box-shadow: 0 20px 50px rgba(25,25,40,0.12);
          }

          .mobile-menu button,
          .mobile-menu a {
            padding: 12px;
            border: 0;
            border-radius: 9px;
            background: transparent;
            color: #515563;
            text-align: left;
            text-decoration: none;
            font-size: 13px;
            font-weight: 700;
          }

          .mobile-menu button:hover,
          .mobile-menu a:hover {
            background: #f2f1f8;
          }

          .hero {
            padding-top: 130px;
          }

          .hero h1 {
            letter-spacing: -3px;
          }

          .window-body {
            grid-template-columns: 1fr;
          }

          .mock-sidebar {
            display: none;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 20px 0;
          }

          .stat:nth-child(2) {
            border-right: 0;
          }

          .ai-layout {
            grid-template-columns: 1fr;
          }

          .workflow-grid {
            grid-template-columns: 1fr;
          }

          .security-box {
            grid-template-columns: auto 1fr;
          }

          .security-badge {
            grid-column: 2;
            width: fit-content;
          }

          .footer-top {
            grid-template-columns: 1fr 1fr;
          }

          .footer-brand {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 600px) {
          .section {
            padding: 75px 0;
          }

          .hero {
            padding: 115px 0 60px;
          }

          .hero h1 {
            font-size: 45px;
            letter-spacing: -2.8px;
          }

          .hero-description {
            font-size: 14px;
          }

          .hero-actions {
            flex-direction: column;
          }

          .primary-button,
          .secondary-button {
            width: 100%;
            max-width: 270px;
          }

          .hero-dashboard {
            margin-top: 45px;
          }

          .window-body {
            min-height: 320px;
          }

          .mock-main {
            padding: 15px;
          }

          .mock-balance-grid {
            grid-template-columns: 1fr;
          }

          .mock-balance-grid .mock-card:not(.dark) {
            display: none;
          }

          .mock-chart-area {
            grid-template-columns: 1fr;
          }

          .mock-side-card {
            display: none;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .feature-card {
            min-height: 215px;
          }

          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }

          .stat {
            padding: 8px 12px;
          }

          .stat-value {
            font-size: 22px;
          }

          .stat-label {
            font-size: 9px;
          }

          .ai-interface {
            padding: 6px;
          }

          .chat-body {
            min-height: 300px;
            padding: 13px;
          }

          .security-box {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .security-badge {
            grid-column: auto;
          }

          .testimonial-card {
            padding: 28px 20px;
          }

          .testimonial-card blockquote {
            font-size: 17px;
          }

          .cta-section {
            padding: 65px 0;
          }

          .cta-box {
            padding: 55px 20px;
            border-radius: 21px;
          }

          .footer-top {
            grid-template-columns: 1fr 1fr;
            gap: 35px 25px;
          }

          .footer-bottom {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
          }
        }

        @media (max-width: 400px) {
          .hero h1 {
            font-size: 40px;
          }

          .section-heading h2,
          .ai-content h2 {
            font-size: 33px;
          }

          .footer-top {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* ========================================
          NAVBAR
      ======================================== */}

      <nav className="landing-nav">
        <div className="nav-inner">

          <Link to="/" className="logo">
            <span className="logo-mark">
              <Wallet size={20} />
            </span>
            Finova
          </Link>

          <div className="desktop-nav">
            <button
              className="nav-link"
              onClick={() => scrollToSection("features")}
            >
              Features
            </button>

            <button
              className="nav-link"
              onClick={() => scrollToSection("how-it-works")}
            >
              How it works
            </button>

            <button
              className="nav-link"
              onClick={() => scrollToSection("ai")}
            >
              AI Assistant
            </button>

            <button
              className="nav-link"
              onClick={() => scrollToSection("faq")}
            >
              FAQ
            </button>
          </div>

          <div className="nav-actions">
            <Link to="/login" className="nav-login">
              Sign in
            </Link>

            <Link to="/register" className="nav-register">
              Get started
              <ArrowRight size={14} />
            </Link>
          </div>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {mobileMenu && (
          <div className="mobile-menu">

            <button onClick={() => scrollToSection("features")}>
              Features
            </button>

            <button onClick={() => scrollToSection("how-it-works")}>
              How it works
            </button>

            <button onClick={() => scrollToSection("ai")}>
              AI Assistant
            </button>

            <button onClick={() => scrollToSection("faq")}>
              FAQ
            </button>

            <Link to="/login" onClick={() => setMobileMenu(false)}>
              Sign in
            </Link>

            <Link to="/register" onClick={() => setMobileMenu(false)}>
              Create account
            </Link>

          </div>
        )}
      </nav>

      {/* ========================================
          HERO
      ======================================== */}

      <section className="hero">

        <div className="landing-container">

          <div className="hero-content">

            <div className="hero-badge">
              <Sparkles size={13} />
              Smarter money management starts here
            </div>

            <h1>
              Make your money
              <br />
              work <span>smarter.</span>
            </h1>

            <p className="hero-description">
              Finova brings your spending, budgets, financial goals,
              reports, and AI-powered insights into one simple
              and intelligent financial platform.
            </p>

            <div className="hero-actions">

              <Link
                to="/register"
                className="primary-button"
              >
                Start for free
                <ArrowRight size={16} />
              </Link>

              <button
                className="secondary-button"
                onClick={() => scrollToSection("features")}
              >
                Explore Finova
                <ArrowDownIcon />
              </button>

            </div>

            <div className="hero-trust">
              <ShieldCheck size={14} />
              Designed for simple, secure and smarter financial management
            </div>

          </div>

          {/* DASHBOARD PREVIEW */}

          <div className="hero-dashboard">

            <div className="dashboard-window">

              <div className="window-header">
                <span className="window-dot" />
                <span className="window-dot" />
                <span className="window-dot" />
              </div>

              <div className="window-body">

                <aside className="mock-sidebar">

                  <div className="mock-sidebar-logo">
                    <span className="mock-sidebar-icon">
                      <Wallet size={13} />
                    </span>
                    Finova
                  </div>

                  <div className="mock-menu-item active">
                    <BarChart3 size={13} />
                    Dashboard
                  </div>

                  <div className="mock-menu-item">
                    <CreditCard size={13} />
                    Transactions
                  </div>

                  <div className="mock-menu-item">
                    <PieChart size={13} />
                    Budget
                  </div>

                  <div className="mock-menu-item">
                    <Target size={13} />
                    Goals
                  </div>

                  <div className="mock-menu-item">
                    <Brain size={13} />
                    AI Assistant
                  </div>

                  <div className="mock-menu-item">
                    <LineChart size={13} />
                    Reports
                  </div>

                </aside>

                <main className="mock-main">

                  <div className="mock-main-top">

                    <div className="mock-title">
                      <div className="mock-title-small">
                        Welcome back
                      </div>

                      <div className="mock-title-large">
                        Your financial overview
                      </div>
                    </div>

                    <div className="mock-avatar" />

                  </div>

                  <div className="mock-balance-grid">

                    <div className="mock-card dark">
                      <div className="mock-card-label">
                        Total Balance
                      </div>

                      <div className="mock-card-value">
                        ₹84,250
                      </div>
                    </div>

                    <div className="mock-card">
                      <div className="mock-card-label">
                        Income
                      </div>

                      <div className="mock-card-value">
                        ₹62.4K
                      </div>
                    </div>

                    <div className="mock-card">
                      <div className="mock-card-label">
                        Expenses
                      </div>

                      <div className="mock-card-value">
                        ₹31.8K
                      </div>
                    </div>

                  </div>

                  <div className="mock-chart-area">

                    <div className="mock-chart">

                      <div className="mock-chart-title">
                        Monthly spending
                      </div>

                      <div className="chart-lines">

                        <div
                          className="chart-bar"
                          style={{ height: "35%" }}
                        />

                        <div
                          className="chart-bar"
                          style={{ height: "50%" }}
                        />

                        <div
                          className="chart-bar highlight"
                          style={{ height: "68%" }}
                        />

                        <div
                          className="chart-bar"
                          style={{ height: "45%" }}
                        />

                        <div
                          className="chart-bar highlight"
                          style={{ height: "78%" }}
                        />

                        <div
                          className="chart-bar"
                          style={{ height: "58%" }}
                        />

                        <div
                          className="chart-bar highlight"
                          style={{ height: "87%" }}
                        />

                        <div
                          className="chart-bar"
                          style={{ height: "63%" }}
                        />

                      </div>

                    </div>

                    <div className="mock-side-card">

                      <div className="mock-chart-title">
                        Savings goal
                      </div>

                      <div className="progress-ring">

                        <svg
                          width="85"
                          height="85"
                          viewBox="0 0 85 85"
                        >
                          <circle
                            cx="42.5"
                            cy="42.5"
                            r="34"
                            fill="none"
                            stroke="#ecebf2"
                            strokeWidth="7"
                          />

                          <circle
                            cx="42.5"
                            cy="42.5"
                            r="34"
                            fill="none"
                            stroke="#7962dc"
                            strokeWidth="7"
                            strokeLinecap="round"
                            strokeDasharray="213.6"
                            strokeDashoffset="53"
                          />
                        </svg>

                        <span className="progress-text">
                          75%
                        </span>

                      </div>

                    </div>

                  </div>

                </main>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ========================================
          STATS
      ======================================== */}

      <section className="stats-section">

        <div className="landing-container">

          <div className="stats-grid">

            {stats.map((stat, index) => (
              <div className="stat" key={index}>
                <div className="stat-value">
                  {stat.value}
                </div>

                <div className="stat-label">
                  {stat.label}
                </div>
              </div>
            ))}

          </div>

        </div>

      </section>

      {/* ========================================
          FEATURES
      ======================================== */}

      <section
        className="section"
        id="features"
      >

        <div className="landing-container">

          <div className="section-heading">

            <div className="section-label">
              <Zap size={12} />
              Everything in one place
            </div>

            <h2>
              One dashboard.
              <br />
              <span className="purple-text">
                Complete control.
              </span>
            </h2>

            <p>
              Stop jumping between spreadsheets and apps.
              Finova gives you the tools you need to understand
              and improve your financial life.
            </p>

          </div>

          <div className="features-grid">

            {features.map((feature, index) => {

              const Icon = feature.icon;

              return (
                <div
                  className="feature-card"
                  key={index}
                >

                  <div className="feature-icon">
                    <Icon size={20} />
                  </div>

                  <div className="feature-tag">
                    {feature.tag}
                  </div>

                  <h3>
                    {feature.title}
                  </h3>

                  <p>
                    {feature.description}
                  </p>

                  <div className="feature-link">
                    Learn more
                    <ArrowUpRight size={12} />
                  </div>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* ========================================
          AI SECTION
      ======================================== */}

      <section
        className="section ai-section"
        id="ai"
      >

        <div className="landing-container">

          <div className="ai-layout">

            <div className="ai-content">

              <div className="section-label">
                <Bot size={13} />
                Finova AI
              </div>

              <h2>
                Your finances,
                <br />
                <span className="purple-text">
                  intelligently understood.
                </span>
              </h2>

              <p>
                Finova AI helps you understand your spending,
                identify opportunities to save, review your
                financial habits, and make better decisions
                with personalized insights.
              </p>

              <div className="ai-points">

                <div className="ai-point">
                  <span className="ai-check">
                    <Check size={13} />
                  </span>
                  Analyze your spending patterns
                </div>

                <div className="ai-point">
                  <span className="ai-check">
                    <Check size={13} />
                  </span>
                  Find potential savings opportunities
                </div>

                <div className="ai-point">
                  <span className="ai-check">
                    <Check size={13} />
                  </span>
                  Review your monthly budget
                </div>

                <div className="ai-point">
                  <span className="ai-check">
                    <Check size={13} />
                  </span>
                  Receive personalized financial tips
                </div>

              </div>

            </div>

            <div className="ai-interface">

              <div className="ai-window">

                <div className="ai-window-header">

                  <div className="ai-window-title">

                    <div className="ai-logo">
                      <Bot size={15} />
                    </div>

                    Finova AI

                  </div>

                  <div className="ai-online">
                    <span className="ai-online-dot" />
                    Online
                  </div>

                </div>

                <div className="chat-body">

                  <div className="chat-message">

                    <div className="chat-avatar">
                      <Bot size={13} />
                    </div>

                    <div className="chat-bubble">
                      Hi! I've analyzed your recent
                      financial activity. How can I help
                      you today?
                    </div>

                  </div>

                  <div className="chat-message user">

                    <div className="chat-bubble">
                      How can I save more this month?
                    </div>

                  </div>

                  <div className="chat-message">

                    <div className="chat-avatar">
                      <Bot size={13} />
                    </div>

                    <div className="chat-bubble">

                      Based on your recent spending,
                      I found three areas where you
                      could potentially save.

                      <div className="chat-insight">

                        <div className="chat-insight-title">
                          AI INSIGHT
                        </div>

                        <p>
                          Your dining expenses are
                          around 18% higher than your
                          usual monthly average.
                          Reducing this category could
                          help you save approximately
                          ₹2,000 this month.
                        </p>

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ========================================
          HOW IT WORKS
      ======================================== */}

      <section
        className="section workflow-section"
        id="how-it-works"
      >

        <div className="landing-container">

          <div className="section-heading">

            <div className="section-label">
              <TrendingUp size={12} />
              Simple workflow
            </div>

            <h2>
              From tracking
              <br />
              to <span className="purple-text">progress.</span>
            </h2>

            <p>
              Finova turns your everyday financial activity
              into clear information and actionable decisions.
            </p>

          </div>

          <div className="workflow-grid">

            {steps.map((step) => {

              const Icon = step.icon;

              return (
                <div
                  className="workflow-card"
                  key={step.number}
                >

                  <div className="workflow-number">
                    {step.number}
                  </div>

                  <div className="workflow-icon">
                    <Icon size={20} />
                  </div>

                  <h3>
                    {step.title}
                  </h3>

                  <p>
                    {step.description}
                  </p>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* ========================================
          SECURITY
      ======================================== */}

      <section className="security-section">

        <div className="landing-container">

          <div className="security-box">

            <div className="security-icon">
              <Lock size={22} />
            </div>

            <div>
              <h3>
                Built with privacy and security in mind
              </h3>

              <p>
                Your financial information should remain
                private. Finova is designed around secure
                account access and responsible data handling.
              </p>
            </div>

            <div className="security-badge">
              <ShieldCheck size={14} />
              Secure experience
            </div>

          </div>

        </div>

      </section>

      {/* ========================================
          TESTIMONIAL
      ======================================== */}

      <section className="section testimonial-section">

        <div className="landing-container">

          <div className="section-heading">

            <div className="section-label">
              <Star size={12} />
              Built for better habits
            </div>

            <h2>
              Make money
              <br />
              <span className="purple-text">
                less complicated.
              </span>
            </h2>

          </div>

          <div className="testimonial-card">

            <div className="stars">
              <Star size={15} fill="currentColor" />
              <Star size={15} fill="currentColor" />
              <Star size={15} fill="currentColor" />
              <Star size={15} fill="currentColor" />
              <Star size={15} fill="currentColor" />
            </div>

            <blockquote>
              "Finova gives you a much clearer picture of
              your money without making personal finance
              feel complicated."
            </blockquote>

            <div className="testimonial-user">
              Designed for modern everyday finance
            </div>

          </div>

        </div>

      </section>

      {/* ========================================
          FAQ
      ======================================== */}

      <section
        className="section faq-section"
        id="faq"
      >

        <div className="landing-container">

          <div className="section-heading">

            <div className="section-label">
              <CircleDollarSign size={12} />
              Questions
            </div>

            <h2>
              Frequently asked
              <br />
              <span className="purple-text">
                questions.
              </span>
            </h2>

          </div>

          <div className="faq-list">

            {faqs.map((faq, index) => {

              const isOpen = activeFaq === index;

              return (
                <div
                  className="faq-item"
                  key={index}
                >

                  <button
                    className={`faq-question ${
                      isOpen ? "open" : ""
                    }`}
                    onClick={() =>
                      setActiveFaq(
                        isOpen ? -1 : index
                      )
                    }
                  >

                    {faq.question}

                    <ChevronDown size={17} />

                  </button>

                  <div
                    className={`faq-answer ${
                      isOpen ? "open" : ""
                    }`}
                  >
                    <p>
                      {faq.answer}
                    </p>
                  </div>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* ========================================
          CTA
      ======================================== */}

      <section className="cta-section">

        <div className="landing-container">

          <div className="cta-box">

            <div className="cta-content">

              <h2>
                Your financial future
                starts with one decision.
              </h2>

              <p>
                Start tracking your money, build better
                habits, and turn your financial goals into
                measurable progress with Finova.
              </p>

              <Link
                to="/register"
                className="cta-button"
              >
                Create your free account
                <ArrowRight size={15} />
              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* ========================================
          FOOTER
      ======================================== */}

      <footer className="footer">

        <div className="landing-container">

          <div className="footer-top">

            <div className="footer-brand">

              <div className="footer-logo">

                <div className="footer-logo-mark">
                  <Wallet size={18} />
                </div>

                Finova

              </div>

              <p>
                A smarter financial platform designed to
                help you understand your money, manage
                your spending, and reach your goals.
              </p>

            </div>

            <div className="footer-column">

              <h4>Product</h4>

              <button onClick={() => scrollToSection("features")}>
                Features
              </button>

              <button onClick={() => scrollToSection("ai")}>
                AI Assistant
              </button>

              <button onClick={() => scrollToSection("how-it-works")}>
                How it works
              </button>

            </div>

            <div className="footer-column">

              <h4>Account</h4>

              <Link to="/login">
                Sign in
              </Link>

              <Link to="/register">
                Create account
              </Link>

              <Link to="/dashboard">
                Dashboard
              </Link>

            </div>

            <div className="footer-column">

              <h4>Explore</h4>

              <button onClick={() => scrollToSection("faq")}>
                FAQ
              </button>

              <button onClick={() => scrollToSection("features")}>
                Benefits
              </button>

              <button onClick={() => scrollToSection("ai")}>
                Finova AI
              </button>

            </div>

          </div>

          <div className="footer-bottom">

            <div>
              © 2026 Finova. All rights reserved.
            </div>

            <div className="footer-bottom-links">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
            </div>

          </div>

        </div>

      </footer>

    </div>
  );
};


/* ========================================
   SMALL LOCAL ICON
======================================== */

const ArrowDownIcon = () => {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </svg>
  );
};


export default Landing;