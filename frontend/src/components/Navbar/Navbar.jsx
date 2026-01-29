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
} from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("Assam");
  const [language, setLanguage] = useState("English");
  const location = useLocation();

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

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about-us" },
    { name: "Branches", path: "/branches" },
    { name: "Doctors", path: "/doctors" },
    { name: "Packages", path: "/packages" },
    { name: "Tests", path: "/tests" },
  ];
  //upload-prescription
  return (
    <nav
      className={`${theme.bg} ${theme.text} font-sans shadow-lg sticky top-0 left-0 w-full z-50`}
    >
      <div className="container mx-auto px-4">
        {/* Top Line */}
        <div className="flex items-center justify-between py-3 border-b border-gray-200">
          {/* Logo */}
          <div className="flex items-center">
            <img
              src="https://www.andacademy.com/resources/wp-content/uploads/2023/10/image4-653b766d5bf1a.webp"
              alt="Logo"
              className="h-10 w-10 md:h-12 md:w-12 lg:h-14 lg:w-14 object-contain"
            />
            <span className="ml-3 text-xl font-bold text-blue-900 hidden md:block">
              Pathkind Labs
            </span>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center space-x-3">
            <button
              className={`flex items-center p-2 rounded-lg ${theme.hover}`}
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              className={`flex items-center p-2 rounded-lg ${theme.hover}`}
            >
              <User className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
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

            <button
              className={`flex items-center space-x-3 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200`}
            >
              <User className="h-4.5 w-4.5" />
              <span className="text-sm font-bold ${theme.darkBlue}">
                Sign In
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center justify-between py-2">
          {/* Navigation Links */}
          <div className="flex items-center space-x-1">
            {" "}
            {/* Changed from space-x-8 to space-x-1 */}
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
                end={link.path === "/"} // This ensures home link is only active when exactly on "/"
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-6">
            <Link to="/reports">
              <button
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}
              >
                <Download className="h-4.5 w-4.5" />
                <span>Download Report</span>
              </button>
            </Link>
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

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div
          className={`md:hidden bg-white border-t ${theme.border} py-6 px-4`}
        >
          {/* Mobile Search */}
          <div className="mb-6">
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
            <Link to="/reports">
              <button
                className={`flex items-center space-x-3 w-full py-3 px-4 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}
              >
                <Download className="h-5 w-5" />
                <span>Download Report</span>
              </button>
            </Link>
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

          {/* Mobile Sign In */}
          <div>
            <button
              className={`flex items-center justify-center space-x-3 w-full py-3 rounded-xl ${theme.hover} font-bold ${theme.darkBlue}`}
            >
              <User className="h-5 w-5" />
              <span>Sign In to Account</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
