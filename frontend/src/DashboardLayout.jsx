import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  LayoutDashboard,
  User,
  ClipboardList,
  FileDown,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Home,
  ShoppingCart,
} from "lucide-react";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import { logout } from "./redux/slices/authSlice";
import toast from "react-hot-toast";

const menuItems = [
  { id: 1, label: "Dashboard",   icon: LayoutDashboard, path: "/dashboard" },
  { id: 2, label: "Profile",     icon: User,            path: "/profile"   },
  { id: 3, label: "Order History", icon: ClipboardList, path: "/orders"    },
  { id: 4, label: "My Reports",  icon: FileDown,        path: "/reports"   },
];

function Sidebar({ collapsed, onClose }) {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useSelector((s) => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
    navigate("/");
    if (onClose) onClose();
  };

  return (
    <aside
      className={`flex flex-col h-full bg-gradient-to-b from-[#0f1c3f] to-[#1a3166] text-white shadow-2xl
        transition-all duration-300`}
    >
      {/* Brand / close (mobile) */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-400/20 flex items-center justify-center">
            <LayoutDashboard size={20} className="text-blue-300" />
          </div>
          <span className="font-bold text-lg tracking-tight">My Account</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-lg hover:bg-white/10 transition"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* User Info */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-400 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {user?.fullName?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{user?.fullName || user?.name || "User"}</p>
            <p className="text-blue-300 text-xs truncate">{user?.email || user?.phoneNumber || ""}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map(({ id, label, icon: Icon, path }) => (
          <NavLink
            key={id}
            to={path}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150
              ${isActive
                ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30"
                : "text-blue-100 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-3">
                  <Icon size={18} className={isActive ? "text-white" : "text-blue-300 group-hover:text-white"} />
                  <span>{label}</span>
                </div>
                {isActive && <ChevronRight size={14} />}
              </>
            )}
          </NavLink>
        ))}

        {/* Divider */}
        <div className="my-3 border-t border-white/10" />

        {/* Go to Home */}
        <NavLink
          to="/"
          onClick={onClose}
          className="group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-blue-100 hover:bg-white/10 hover:text-white transition-all duration-150"
        >
          <Home size={18} className="text-blue-300 group-hover:text-white" />
          <span>Go to Home</span>
        </NavLink>

        {/* Book Test */}
        <NavLink
          to="/tests"
          onClick={onClose}
          className="group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-blue-100 hover:bg-white/10 hover:text-white transition-all duration-150"
        >
          <ShoppingCart size={18} className="text-blue-300 group-hover:text-white" />
          <span>Book a Test</span>
        </NavLink>
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all duration-150"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex flex-1 overflow-hidden pt-20 lg:pt-40">
        {/* Desktop Sidebar (always visible lg+) */}
        <div className="hidden lg:flex lg:flex-col lg:w-64 lg:flex-shrink-0 sticky top-0 h-[calc(100vh-80px)] lg:h-[calc(100vh-160px)]">
          <Sidebar />
        </div>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            {/* Drawer */}
            <div className="relative w-72 flex-shrink-0 flex flex-col h-full z-10">
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          {/* Mobile top bar */}
          <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition"
            >
              <Menu size={20} className="text-gray-700" />
            </button>
            <span className="font-semibold text-gray-800 text-sm">My Account</span>
          </div>

          <div className="p-4 lg:p-8 min-h-full">
            <Outlet />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

export default DashboardLayout;