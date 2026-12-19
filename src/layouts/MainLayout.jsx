import React from "react";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <div className="main-layout">
      <Outlet />

      <style>{`
        .main-layout {
          min-height: 100vh;
          width: 100%;
        }
      `}</style>
    </div>
  );
};

export default MainLayout;