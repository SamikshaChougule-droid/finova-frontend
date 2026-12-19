import React from "react";
import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="auth-layout">
      <Outlet />

      <style>{`
        .auth-layout {
          min-height: 100vh;
          width: 100%;
        }
      `}</style>
    </div>
  );
};

export default AuthLayout;