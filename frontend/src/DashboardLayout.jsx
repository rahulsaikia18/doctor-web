import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import Topbar from "./UserPages/Topbar";

function DashboardLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Topbar /> {/* Topbar always shown in dashboard layout */}
      
      <main className="flex-grow pt-0">
        <Outlet />
      </main>

      <div className="bg-gray-900 text-white p-4 text-Centre">
        <Footer />
      </div>
    </div>
  );
}

export default DashboardLayout;