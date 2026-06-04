import React, { useState, useEffect } from "react";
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
  MapPin,
  ArrowRight
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice";
import toast from "react-hot-toast";
import heroBg from "../../assets/hero.png";

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("Assam");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [language, setLanguage] = useState("English");
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent scroll when menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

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
    setIsMobileMenuOpen(false);
  };

  const handleDownloadClick = () => {
    if (isAuthenticated) {
      navigate("/reports");
    } else {
      navigate("/login", { state: { from: "/reports" } });
    }
    setIsMobileMenuOpen(false);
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
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 border-b ${
          scrolled 
            ? "bg-white/70 backdrop-blur-xl shadow-lg border-white/20" 
            : "bg-white/10 backdrop-blur-md border-white/10"
        }`}
      >
        {/* Top bar with quick actions */}
        <div className="hidden lg:flex justify-between items-center px-8 py-1.5 bg-blue-900/90 backdrop-blur-md text-white text-sm">
          <div className="flex items-center space-x-6">
            <span className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-blue-300" />
              <span>Available across Eastern India</span>
            </span>
            <span className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-blue-300" />
              <span>Emergency: +91-234-567-890</span>
            </span>
          </div>
          <div className="flex items-center space-x-6">
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1.5 hover:text-blue-300 transition-colors"
            >
              <Globe className="h-4 w-4" />
              <span>{language}</span>
            </button>
            <Link to="/upload-prescription" className="hover:text-blue-300 transition-colors">
              Upload Prescription
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate("/")}>
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mr-3 shadow-md shadow-blue-200">
                <span className="text-white font-bold text-xl">D</span>
              </div>
              <div className="flex flex-col drop-shadow-sm">
                <span className="text-xl font-bold text-gray-900 leading-tight">Dupleix</span>
                <span className="text-xs font-semibold text-blue-700 tracking-wider uppercase">Diagnostic Center</span>
              </div>
            </div>

            {/* Desktop Search */}
            <div className="hidden lg:flex flex-1 max-w-xl ml-8 relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-500 group-focus-within:text-blue-600 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search tests, doctors, packages..."
                className="w-full pl-11 pr-32 py-2.5 rounded-full bg-white/60 backdrop-blur-md border border-white/40 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 focus:bg-white/90 transition-all shadow-inner placeholder-gray-500"
              />
              <div className="absolute inset-y-1 right-1 flex items-center">
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="h-full py-0 pl-3 pr-8 border-l border-gray-300/50 bg-transparent text-sm text-gray-700 focus:outline-none font-semibold appearance-none cursor-pointer hover:text-blue-700"
                >
                  <option value="Assam">Assam</option>
                  <option value="Bihar">Bihar</option>
                  <option value="West Bengal">West Bengal</option>
                </select>
                <ChevronDown className="h-4 w-4 text-gray-500 absolute right-3 pointer-events-none" />
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-3 ml-8">
              <button
                onClick={handleDownloadClick}
                className="flex items-center space-x-2 px-4 py-2 rounded-full text-blue-700 bg-white/60 backdrop-blur-md hover:bg-white/90 border border-white/40 font-semibold transition-all shadow-sm"
              >
                <Download className="h-4.5 w-4.5" />
                <span>Reports</span>
              </button>

              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-full bg-white/60 backdrop-blur-md hover:bg-white/90 border border-white/40 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  >
                    <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-sm">
                      {user?.phoneNumber?.charAt(0) || "U"}
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{user?.phoneNumber?.slice(0, 5)}...</span>
                    <ChevronDown className={`h-4 w-4 text-gray-600 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-3 w-56 bg-white/95 backdrop-blur-xl rounded-xl shadow-xl py-2 z-50 border border-white/50 transform origin-top-right transition-all">
                      <div className="px-4 py-3 border-b border-gray-100/50">
                        <p className="text-sm font-semibold text-gray-900">+91 {user?.phoneNumber}</p>
                        <p className="text-xs text-gray-500 capitalize font-medium">{user?.role || "User"}</p>
                      </div>
                      <Link
                        to={user?.role === "admin" ? "/admin/dashboard" : "/dashboard"}
                        className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium transition-colors"
                        onClick={() => setIsProfileDropdownOpen(false)}
                      >
                        <LayoutDashboard className="h-4.5 w-4.5 mr-3" />
                        Dashboard
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors"
                      >
                        <LogOut className="h-4.5 w-4.5 mr-3" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleSignIn}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-blue-600/90 backdrop-blur-md hover:bg-blue-700 text-white font-semibold transition-all shadow-lg shadow-blue-500/30 border border-blue-500/50 hover:-translate-y-0.5"
                >
                  <User className="h-4.5 w-4.5" />
                  <span>Sign In</span>
                </button>
              )}
            </div>

            {/* Mobile/Tablet Toggles */}
            <div className="flex items-center space-x-3 lg:hidden">
              <button
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                className="p-2 text-gray-700 bg-white/30 backdrop-blur-md rounded-full shadow-sm hover:bg-white/50 transition-colors border border-white/20"
              >
                <Search className="h-6 w-6" />
              </button>
              {/* Note: Hamburger is removed here, we use bottom tab bar for menu on mobile now. But let's keep it as an option or maybe hide it? Actually, having both is fine, but bottom bar is easier to reach. Let's keep it for tablet. */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 text-gray-800 bg-white/30 backdrop-blur-md rounded-full shadow-sm hover:bg-white/50 transition-colors border border-white/20 hidden md:block lg:hidden"
              >
                <Menu className="h-7 w-7" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:block border-t border-white/20 bg-white/20 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center space-x-8 py-3">
              {navLinks.map((link, index) => (
                <NavLink
                  key={index}
                  to={link.path}
                  className={({ isActive }) => `
                    relative font-bold text-sm transition-colors py-1 drop-shadow-sm
                    ${isActive ? "text-blue-700" : "text-gray-800 hover:text-blue-700"}
                  `}
                  end={link.path === "/"}
                >
                  {({ isActive }) => (
                    <>
                      {link.name}
                      {isActive && (
                        <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-full" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Expandable Search */}
        <div 
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white/80 backdrop-blur-xl border-b border-white/40 ${
            isMobileSearchOpen ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="p-4 relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
              <input
                type="text"
                placeholder="Search tests, doctors..."
                className="w-full pl-10 pr-12 py-3 bg-white/70 backdrop-blur-md border border-white/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white transition-all shadow-sm placeholder-gray-500"
                autoFocus={isMobileSearchOpen}
              />
              <button 
                onClick={() => setIsMobileSearchOpen(false)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-gray-200/50 hover:bg-gray-200 text-gray-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Spacer for fixed navbar */}
      <div className="h-20 lg:h-32 hidden" /> {/* Hidden to allow hero overlap, each page should manage top padding if not hero */}

      {/* Off-canvas Mobile Menu (Sidebar) */}
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[50] lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Glassmorphism Sidebar */}
      <div 
        className={`fixed top-0 right-0 h-full w-[85%] max-w-sm bg-cover bg-center border-l border-white/50 z-[60] lg:hidden shadow-[-10px_0_30px_rgba(0,0,0,0.1)] transform transition-transform duration-300 ease-in-out flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        {/* Overlay for glassmorphism effect over the background image */}
        <div className="absolute inset-0 bg-white/80 backdrop-blur-xl z-[-1]"></div>
        
        <div className="flex items-center justify-between p-5 border-b border-white/40 bg-white/30">
          <div className="flex items-center">
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-2 shadow-md">
                <span className="text-white font-bold text-lg">D</span>
              </div>
              <span className="text-lg font-bold text-gray-900 drop-shadow-sm">Menu</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 bg-white/50 text-gray-800 hover:bg-white/80 rounded-full transition-colors shadow-sm border border-white/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 pb-24"> {/* Extra padding for bottom bar */}
          {/* Auth Section */}
          <div className="mb-8">
            {isAuthenticated ? (
              <div className="bg-white/50 backdrop-blur-md rounded-2xl p-4 border border-white/60 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xl shadow-md">
                    {user?.phoneNumber?.charAt(0) || "U"}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">+91 {user?.phoneNumber}</p>
                    <p className="text-sm text-blue-700 font-bold capitalize drop-shadow-sm">{user?.role || "Patient"}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={user?.role === "admin" ? "/admin/dashboard" : "/dashboard"}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center space-x-1.5 py-2.5 bg-white/80 text-blue-700 rounded-xl font-bold shadow-sm text-sm border border-white/50 hover:bg-white"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center space-x-1.5 py-2.5 bg-white/80 text-red-600 rounded-xl font-bold shadow-sm text-sm border border-white/50 hover:bg-white"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={handleSignIn}
                className="w-full flex items-center justify-between p-4 bg-blue-600/90 backdrop-blur-md text-white rounded-2xl shadow-lg shadow-blue-500/30 border border-blue-500/50"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <User className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold">Sign In / Register</p>
                    <p className="text-xs text-blue-100 font-medium">Access your reports & bookings</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Quick Actions removed from here as they are in bottom bar now, but can keep for tablet */}
          <div className="hidden md:grid grid-cols-2 gap-3 mb-8">
             <button
                onClick={handleDownloadClick}
                className="flex flex-col items-center justify-center p-4 bg-white/50 backdrop-blur-md rounded-2xl border border-white/60 hover:bg-white/80 transition-colors shadow-sm group"
              >
                <div className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center mb-2 shadow-sm text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                   <Download className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-gray-800">Get Reports</span>
              </button>
              
              <Link
                to="/upload-prescription"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex flex-col items-center justify-center p-4 bg-white/50 backdrop-blur-md rounded-2xl border border-white/60 hover:bg-white/80 transition-colors shadow-sm group"
              >
                <div className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center mb-2 shadow-sm text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                   <Upload className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-gray-800">Prescription</span>
              </Link>
          </div>

          {/* Nav Links */}
          <div className="space-y-1 bg-white/30 p-3 rounded-2xl border border-white/40 shadow-sm backdrop-blur-sm">
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-wider mb-3 px-2">Navigation</h3>
            {navLinks.map((link, index) => (
              <NavLink
                key={index}
                to={link.path}
                className={({ isActive }) => `
                  flex items-center justify-between px-4 py-3.5 rounded-xl font-bold transition-all
                  ${isActive ? "bg-white/80 text-blue-700 shadow-sm border border-white/60" : "text-gray-800 hover:bg-white/50 border border-transparent"}
                `}
                onClick={() => setIsMobileMenuOpen(false)}
                end={link.path === "/"}
              >
                {link.name}
                <ArrowRight className="h-4 w-4 opacity-40" />
              </NavLink>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 bg-white/40 backdrop-blur-lg border-t border-white/50 mt-auto space-y-3 pb-safe">
          <button
            onClick={toggleLanguage}
            className="flex items-center justify-between w-full p-3 bg-white/60 backdrop-blur-md rounded-xl border border-white/50 font-bold text-gray-800 shadow-sm"
          >
            <div className="flex items-center space-x-3">
              <Globe className="h-5 w-5 text-gray-600" />
              <span>Language</span>
            </div>
            <span className="text-blue-700 font-black bg-white/80 px-3 py-1 rounded-lg shadow-sm border border-white/60">
              {language === "English" ? "বাংলা" : "English"}
            </span>
          </button>
          
          <button
            onClick={handleCall}
            className="flex items-center justify-center space-x-2 w-full p-3.5 bg-green-500/90 backdrop-blur-md hover:bg-green-600 text-white rounded-xl font-bold transition-colors shadow-lg shadow-green-500/30 border border-green-500/50"
          >
            <Phone className="h-5 w-5" />
            <span>Call +91-234-567-890</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar (App-like Navigation) */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white/70 backdrop-blur-2xl border-t border-white/50 shadow-[0_-10px_30px_rgba(0,0,0,0.1)] z-40 flex justify-around items-center pt-2 pb-safe px-2">
        <button 
          onClick={() => { setIsMobileSearchOpen((prev) => !prev); setIsMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
          className="flex flex-col items-center p-2 text-gray-700 hover:text-blue-600 transition-colors w-1/4"
        >
          <div className="p-1.5 bg-white/50 rounded-xl mb-1 shadow-sm border border-white/60">
            <Search className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold">Search</span>
        </button>
        <button 
          onClick={handleDownloadClick} 
          className="flex flex-col items-center p-2 text-gray-700 hover:text-blue-600 transition-colors w-1/4"
        >
          <div className="p-1.5 bg-white/50 rounded-xl mb-1 shadow-sm border border-white/60">
            <Download className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold">Reports</span>
        </button>
        <Link 
          to="/upload-prescription" 
          className="flex flex-col items-center p-2 text-gray-700 hover:text-blue-600 transition-colors w-1/4"
        >
          <div className="p-1.5 bg-white/50 rounded-xl mb-1 shadow-sm border border-white/60">
            <Upload className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold">Upload</span>
        </Link>
        <button 
          onClick={() => setIsMobileMenuOpen(true)} 
          className="flex flex-col items-center p-2 text-gray-700 hover:text-blue-600 transition-colors w-1/4"
        >
          <div className="p-1.5 bg-blue-600 text-white rounded-xl mb-1 shadow-md border border-blue-500/50">
            <Menu className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-blue-700">Menu</span>
        </button>
      </div>

    </>
  );
}

export default Navbar;