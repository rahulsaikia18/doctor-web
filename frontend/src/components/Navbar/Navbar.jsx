import React, { useState } from "react";
import {
  Search,
  Phone,
  User,
  Menu,
  X,
  Globe,
  Download,
  Upload,
  ChevronDown,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice";
import toast from "react-hot-toast";

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("Assam");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [language, setLanguage] = useState("English");
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const theme = {
    bg: "bg-gray-50",
    text: "text-gray-900",
    hover: "hover:bg-gray-100",
    border: "border-gray-200",
    darkBlue: "text-blue-900",
  };

  const handleCall = () => {
    window.open("tel:+1234567890");
  };

  const toggleLanguage = () => {
    setLanguage(language === "English" ? "বাংলা" : "English");
  };

  const handleLogout = () => {
    dispatch(logout());
    setIsProfileDropdownOpen(false);
    setIsMobileMenuOpen(false);
    toast.success("Logged out successfully!");
    navigate("/");
  };

  const handleSignIn = () => {
    navigate("/login");
    setIsMobileSearchOpen(false);
  };

  const toggleMobileSearch = () => {
    setIsMobileSearchOpen((prev) => !prev);
    setIsMobileMenuOpen(false);
  };

  // Handler for Download Report button - checks authentication
  const handleDownloadClick = () => {
    if (isAuthenticated) {
      navigate("/reports");
    } else {
      navigate("/login", { state: { from: "/reports" } });
    }
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about-us" },
    { name: "Branches", path: "/branches" },
    { name: "Doctors", path: "/doctors" },
    { name: "Packages", path: "/packages" },
    { name: "Tests", path: "/tests" },
  ];

  return (
    <nav
      className={`bg-transparent ${theme.text} font-sans shadow-lg sticky top-0 left-0 w-full z-50`}
    >
      <div className=" mx-auto ">
        {/* Top Line - Blue Background */}
        <div className="flex items-center justify-between py-3 border-b border-gray-200 bg-blue-600 text-white">
          {/* Logo */}
          <span className="text-lg md:text-xl pl-10 font-semibold tracking-tight text-white font-[Poppins]">
            Dupleix Diagnostic Center
          </span>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center space-x-3">
            <button
              onClick={toggleMobileSearch}
              className={`flex items-center p-2 rounded-lg ${theme.hover}`}
            >
              <Search className="h-5 w-5" />
            </button>
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() =>
                    setIsProfileDropdownOpen(!isProfileDropdownOpen)
                  }
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100"
                >
                  <User className="h-5 w-5" />
                  <ChevronDown className="h-4 w-4" />
                </button>
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50 border border-gray-200">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">
                        {user?.phoneNumber || "User"}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {user?.role || "User"}
                      </p>
                    </div>
                    <Link
                      to="/dashboard"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4 mr-2" />
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleSignIn}
                className={`flex items-center p-2 rounded-lg ${theme.hover}`}
              >
                <User className="h-5 w-5" />
              </button>
            )}
            <button
              onClick={() => {
                setIsMobileMenuOpen(!isMobileMenuOpen);
                setIsMobileSearchOpen(false);
              }}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Desktop Search & Location */}
          <div className="hidden lg:flex items-center flex-1 max-w-2xl mx-8">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-4.5 w-4.5 text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="Search for doctors, medicines, services..."
                className="w-full pl-12 pr-4 py-2.5 rounded-l-xl bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="appearance-none py-2.5 pl-4 pr-10 rounded-r-xl bg-white border border-gray-300 border-l-0 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Assam">Assam</option>
                <option value="Bihar">Bihar</option>
                <option value="West Bengal">West Bengal</option>
                <option value="Delhi">Delhi</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Bangalore">Bangalore</option>
              </select>
            </div>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={toggleLanguage}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200`}
              title={`Switch to ${language === "English" ? "বাংলা" : "English"}`}
            >
              <Globe className="h-4.5 w-4.5" />
              <span className="text-sm font-medium text-gray-700">
                {language}
              </span>
            </button>

            <button
              onClick={handleCall}
              className={`flex items-center space-x-3 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 group`}
            >
              <Phone className="h-4.5 w-4.5 relative z-10" />
              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900">
                  Call Now
                </div>
                <div className="text-xs text-gray-600">+1-234-567-890</div>
              </div>
            </button>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() =>
                    setIsProfileDropdownOpen(!isProfileDropdownOpen)
                  }
                  className={`flex items-center space-x-3 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200`}
                >
                  <User className="h-4.5 w-4.5" />
                  <div className="text-left">
                    <div className="text-sm font-semibold text-gray-900">
                      {user?.phoneNumber?.slice(0, 5)}...
                    </div>
                    <div className="text-xs text-gray-600 capitalize">
                      {user?.role || "User"}
                    </div>
                  </div>
                  <ChevronDown className="h-4 w-4" />
                </button>
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50 border border-gray-200">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">
                        +91 {user?.phoneNumber}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {user?.role || "User"}
                      </p>
                    </div>
                    <Link
                      to={
                        user?.role === "admin"
                          ? "/admin/dashboard"
                          : "/dashboard"
                      }
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4 mr-2" />
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleSignIn}
                className={`flex items-center space-x-3 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200`}
              >
                <User className="h-4.5 w-4.5" />
                <span className="text-sm font-bold ${theme.darkBlue}">
                  Sign In
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop Navigation Links - Water Blur */}
        <div className="hidden md:flex items-center justify-between py-2 bg-white/30 backdrop-blur-md">
          {/* Navigation Links */}
          <div className="flex items-center space-x-1">
            {navLinks.map((link, index) => (
              <NavLink
                key={index}
                to={link.path}
                className={({ isActive }) => `
                  font-medium px-4 py-2.5 rounded-lg transition-all duration-200
                  ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-gray-900 hover:bg-gray-100 hover:text-blue-700"
                  }
                `}
                end={link.path === "/"}
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-6">
            {/* Download Report - Protected with authentication check */}
            <button
              onClick={handleDownloadClick}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}
            >
              <Download className="h-4.5 w-4.5" />
              <span>Download Report</span>
            </button>

            {/* Upload Prescription - Remains as Link (no check) */}
            <Link to="/upload-prescription">
              <button
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}
              >
                <Upload className="h-4.5 w-4.5" />
                <span>Upload Prescription</span>
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Search - Water Blur */}
      {isMobileSearchOpen && (
        <div className="md:hidden bg-white/30 backdrop-blur-md border-t border-gray-200 py-4 px-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4.5 w-4.5 text-gray-500" />
            </div>
            <input
              type="text"
              placeholder="Search doctors, medicines..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )}

      {/* Mobile Menu - Water Blur */}
      {isMobileMenuOpen && (
        <div
          className={`md:hidden bg-white/30 backdrop-blur-md border-t ${theme.border} py-6 px-4`}
        >
          {/* Mobile Navigation Links */}
          <div className="space-y-2 mb-6">
            {navLinks.map((link, index) => (
              <NavLink
                key={index}
                to={link.path}
                className={({ isActive }) => `
                  block px-4 py-3 rounded-xl font-medium transition-colors duration-150
                  ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-gray-50 text-gray-800 hover:bg-gray-100"
                  }
                `}
                onClick={() => setIsMobileMenuOpen(false)}
                end={link.path === "/"}
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* Mobile Action Buttons */}
          <div className="space-y-3 mb-6">
            {/* Download Report - Protected with authentication check */}
            <button
              onClick={handleDownloadClick}
              className={`flex items-center space-x-3 w-full py-3 px-4 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}
            >
              <Download className="h-5 w-5" />
              <span>Download Report</span>
            </button>

            {/* Upload Prescription - Remains as Link (no check) */}
            <Link to="/upload-prescription">
              <button
                className={`flex items-center space-x-3 w-full py-3 px-4 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}
              >
                <Upload className="h-5 w-5" />
                <span>Upload Prescription</span>
              </button>
            </Link>
          </div>

          {/* Mobile Language Toggle */}
          <div className="mb-4">
            <button
              onClick={toggleLanguage}
              className={`flex items-center justify-between w-full py-3 px-4 rounded-xl ${theme.hover} transition-colors duration-200`}
            >
              <div className="flex items-center space-x-3">
                <Globe className="h-5 w-5" />
                <span className="font-medium text-gray-800">Language</span>
              </div>
              <span className="font-bold ${theme.darkBlue}">
                {language === "English" ? "বাংলা" : "English"}
              </span>
            </button>
          </div>

          {/* Mobile Call Now */}
          <div className="mb-4">
            <button
              onClick={handleCall}
              className={`flex items-center justify-between w-full py-3 px-4 rounded-xl ${theme.hover} transition-colors duration-200`}
            >
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-semibold text-gray-900">Call Now</div>
                  <div className="text-sm text-gray-600">+1-234-567-890</div>
                </div>
              </div>
            </button>
          </div>

          {/* Mobile Sign In / Profile */}
          <div>
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="px-4 py-3 bg-gray-50 rounded-xl">
                  <p className="font-medium text-gray-900">
                    +91 {user?.phoneNumber}
                  </p>
                  <p className="text-sm text-gray-600 capitalize">
                    {user?.role || "User"}
                  </p>
                </div>
                <Link
                  to={
                    user?.role === "admin" ? "/admin/dashboard" : "/dashboard"
                  }
                  className="flex items-center justify-center space-x-3 w-full py-3 rounded-xl hover:bg-gray-100 font-bold text-blue-900"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <LayoutDashboard className="h-5 w-5" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center space-x-3 w-full py-3 rounded-xl hover:bg-gray-100 font-bold text-red-600"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleSignIn}
                className={`flex items-center justify-center space-x-3 w-full py-3 rounded-xl ${theme.hover} font-bold ${theme.darkBlue}`}
              >
                <User className="h-5 w-5" />
                <span>Sign In to Account</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;