import React from "react";
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Layouts
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

// Landing
import Landing from "../pages/landing/Landing";

// Authentication
import Login from "../pages/auth/Login";
import Registration from "../pages/auth/Registration";

// Profile Setup / Onboarding
import ProfileSetup from "../pages/ProfileSetup";

// Dashboard Pages
import Dashboard from "../pages/dashboard/Dashboard";
import Transactions from "../pages/transactions/Transactions";
import Budget from "../pages/budget/Budget";
import Goals from "../pages/goals/Goals";
import AI from "../pages/ai/AI";
import Reports from "../pages/reports/Reports";
import Profile from "../pages/profile/Profile";
import Settings from "../pages/settings/Settings";

const AppRoutes = () => {
  return (
    <Routes>

      {/* =====================================================
          LANDING PAGE
      ===================================================== */}

      <Route element={<MainLayout />}>

        <Route
          path="/"
          element={<Landing />}
        />

      </Route>


      {/* =====================================================
          AUTHENTICATION
      ===================================================== */}

      <Route element={<AuthLayout />}>

        {/* Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Registration */}
        <Route
          path="/register"
          element={<Registration />}
        />

        {/* Alternative registration URL */}
        <Route
          path="/registration"
          element={<Registration />}
        />

      </Route>


      {/* =====================================================
          PROFILE SETUP / ONBOARDING
      ===================================================== */}

      <Route
        path="/profile-setup"
        element={<ProfileSetup />}
      />


      {/* =====================================================
          DASHBOARD APPLICATION
      ===================================================== */}

      <Route element={<DashboardLayout />}>

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* Transactions */}
        <Route
          path="/transactions"
          element={<Transactions />}
        />

        {/* Budget */}
        <Route
          path="/budget"
          element={<Budget />}
        />

        {/* Financial Goals */}
        <Route
          path="/goals"
          element={<Goals />}
        />

        {/* AI Assistant */}
        <Route
          path="/ai"
          element={<AI />}
        />

        {/* Reports */}
        <Route
          path="/reports"
          element={<Reports />}
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={<Profile />}
        />

        {/* Settings */}
        <Route
          path="/settings"
          element={<Settings />}
        />

      </Route>


      {/* =====================================================
          404 / UNKNOWN ROUTES
      ===================================================== */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
};

export default AppRoutes;
