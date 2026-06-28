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
  ArrowRight,
  ShoppingCart
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, openAuthModal } from "../../redux/slices/authSlice";
import { togglePrescriptionModal } from "../../redux/slices/uiSlice";
import toast from "react-hot-toast";
import logo from "../../assets/logo.jpg";
import api from "../../services/api";

const GOOGLE_TRANSLATE_ELEMENT_ID = "google_translate_element";
const GOOGLE_TRANSLATE_SCRIPT_ID = "google-translate-script";
const LANGUAGE_STORAGE_KEY = "preferredLanguage";

const setGoogleTranslateCookie = (languageCode) => {
  const cookieValue = `/en/${languageCode}`;
  document.cookie = `googtrans=${cookieValue}; path=/; SameSite=Lax`;

  // Google Translate can create a domain-scoped cookie in production.
  if (window.location.hostname.includes(".")) {
    document.cookie = `googtrans=${cookieValue}; path=/; domain=.${window.location.hostname}; SameSite=Lax`;
  }
};

const applyGoogleTranslation = (languageCode) => {
  setGoogleTranslateCookie(languageCode);

  const languageSelect = document.querySelector(".goog-te-combo");
  if (!languageSelect) return false;

  languageSelect.value = languageCode;
  languageSelect.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
};

const WhatsAppIcon = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
);

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [language, setLanguage] = useState(() =>
    localStorage.getItem(LANGUAGE_STORAGE_KEY) === "bn" ? "বাংলা" : "English"
  );
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const cartCount = useSelector(s => s.cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0);

  const [states, setStates] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    api.get('/public/states').then(r => {
      if (r.data?.success) {
        setStates(r.data.states || []);
      }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    const initializeGoogleTranslate = () => {
      if (!window.google?.translate?.TranslateElement) return;

      const container = document.getElementById(GOOGLE_TRANSLATE_ELEMENT_ID);
      if (container && !container.hasChildNodes()) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "en,bn",
            autoDisplay: false,
          },
          GOOGLE_TRANSLATE_ELEMENT_ID
        );
      }
    };

    window.googleTranslateElementInit = initializeGoogleTranslate;

    if (window.google?.translate?.TranslateElement) {
      initializeGoogleTranslate();
      return;
    }

    if (!document.getElementById(GOOGLE_TRANSLATE_SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = GOOGLE_TRANSLATE_SCRIPT_ID;
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleGlobalSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      // Navigate to doctors page with search query
      navigate(`/doctors?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileSearchOpen(false);
    }
  };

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
    window.open("tel:+919831188370");
  };

  const handleSupport = () => {
    window.open("https://wa.me/919831188370", "_blank");
  };

  const toggleLanguage = () => {
    const nextLanguageCode = language === "English" ? "bn" : "en";
    const nextLanguageLabel = nextLanguageCode === "bn" ? "বাংলা" : "English";

    localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguageCode);
    setLanguage(nextLanguageLabel);

    // Returning to the source language is most reliable after a refresh.
    if (!applyGoogleTranslation(nextLanguageCode) || nextLanguageCode === "en") {
      window.location.reload();
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setIsProfileDropdownOpen(false);
    setIsMobileMenuOpen(false);
    toast.success("Logged out successfully!");
    navigate("/");
  };

  const handleSignIn = () => {
    dispatch(openAuthModal());
    setIsMobileSearchOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleDownloadClick = () => {
    if (isAuthenticated) {
      navigate("/reports");
    } else {
      dispatch(openAuthModal());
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
    { name: "Careers", path: "/careers" },
    { name: "Blogs", path: "/blogs" },
  ];

  return (
    <>
      <div id={GOOGLE_TRANSLATE_ELEMENT_ID} className="hidden" aria-hidden="true" />
      <nav
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 border-b ${
          scrolled 
            ? "bg-gray-100/90 backdrop-blur-xl shadow-lg border-gray-200/50" 
            : "bg-gray-50/80 backdrop-blur-md border-gray-200/30"
        }`}
      >
        {/* Top bar with quick actions */}
        <div className="hidden lg:flex justify-between items-center px-8 py-1.5 bg-blue-900/90 backdrop-blur-md text-white text-sm border-b border-gray-200/50">
          <div className="flex items-center space-x-6">
            <span className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="font-medium">Available across Eastern India</span>
            </span>
            <span className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-blue-600" />
              <span className="font-medium">Emergency: 9831188370 / 8777528391</span>
            </span>
          </div>
          <div className="flex items-center space-x-6">
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1.5 hover:text-blue-600 font-medium transition-colors"
            >
              <Globe className="h-4 w-4" />
              <span>{language}</span>
            </button>
            <button onClick={() => dispatch(togglePrescriptionModal(true))} className="hover:text-blue-600 font-medium transition-colors">
              Upload Prescription
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate("/")}>
              <img src={logo} alt="Dupleix Diagnostic Centre" className="h-12 w-auto mr-3 rounded" />
              <div className="flex flex-col drop-shadow-sm">
                <span className="text-xl font-bold text-gray-900 leading-tight">Dupleix</span>
                <span className="text-xs font-semibold text-blue-700 tracking-wider uppercase">Diagnostic Centre</span>
              </div>
            </div>

            {/* Desktop Search */}
            <div className="hidden lg:flex flex-1 max-w-xl ml-8 relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-500 group-focus-within:text-blue-600 transition-colors" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleGlobalSearch}
                placeholder="Search tests, doctors, packages..."
                className="w-full pl-11 pr-32 py-2.5 rounded-full bg-white/60 backdrop-blur-md border border-white/40 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 focus:bg-white/90 transition-all shadow-inner placeholder-gray-500"
              />
              <div className="absolute inset-y-1 right-1 flex items-center">
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="h-full py-0 pl-3 pr-8 border-l border-gray-300/50 bg-transparent text-sm text-gray-700 focus:outline-none font-semibold appearance-none cursor-pointer hover:text-blue-700"
                >
                  <option value="all">All States</option>
                  {states.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
                </select>
                <ChevronDown className="h-4 w-4 text-gray-500 absolute right-3 pointer-events-none" />
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-3 ml-8">
              
              <button
                onClick={handleSupport}
                className="flex items-center space-x-2 px-4 py-2 rounded-full text-green-600 bg-transparent hover:bg-green-50 border-2 border-green-500 font-semibold transition-all shadow-sm group"
              >
                <WhatsAppIcon className="h-4.5 w-4.5 group-hover:scale-110 transition-transform" />
                <span>Support</span>
              </button>

              <button
                onClick={() => navigate('/cart')}
                className="relative flex items-center space-x-2 px-4 py-2 rounded-full text-blue-700 bg-white/60 backdrop-blur-md hover:bg-white/90 border border-white/40 font-semibold transition-all shadow-sm hover:-translate-y-0.5 group"
              >
                <ShoppingCart className="h-4.5 w-4.5 text-blue-600 group-hover:scale-110 transition-transform" />
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow">{cartCount > 9 ? '9+' : cartCount}</span>
                )}
              </button>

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
        <div className="hidden lg:block border-t border-gray-200/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-end items-center space-x-8 py-3">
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleGlobalSearch}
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
        className={`fixed top-0 right-0 h-full w-[85%] max-w-sm bg-white/80 backdrop-blur-2xl border-l border-white/50 z-[60] lg:hidden shadow-[-10px_0_30px_rgba(0,0,0,0.1)] transform transition-transform duration-300 ease-in-out flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-white/40 bg-white/30">
          <div className="flex items-center">
              <img src={logo} alt="Logo" className="h-8 w-auto mr-2 rounded" />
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
              
              <button
                onClick={() => { setIsMobileMenuOpen(false); dispatch(togglePrescriptionModal(true)); }}
                className="flex flex-col items-center justify-center p-4 bg-white/50 backdrop-blur-md rounded-2xl border border-white/60 hover:bg-white/80 transition-colors shadow-sm group"
              >
                <div className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center mb-2 shadow-sm text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                   <Upload className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-gray-800">Prescription</span>
              </button>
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
            <span>Call 9831188370 / 8777528391</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar (App-like Navigation) */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white/70 backdrop-blur-2xl border-t border-white/50 shadow-[0_-10px_30px_rgba(0,0,0,0.1)] z-40 flex justify-around items-center pt-2 pb-safe px-2">
        <button 
          onClick={() => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
          className="flex flex-col items-center p-2 text-gray-700 hover:text-blue-600 transition-colors flex-1"
        >
          <div className="p-1.5 bg-white/50 rounded-xl mb-1 shadow-sm border border-white/60">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          </div>
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button 
          onClick={() => navigate('/cart')} 
          className="flex flex-col items-center p-2 text-gray-700 hover:text-blue-600 transition-colors flex-1 relative"
        >
          <div className="p-1.5 bg-white/50 rounded-xl mb-1 shadow-sm border border-white/60">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold">Cart</span>
          {cartCount > 0 && (
            <span className="absolute top-1 right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow">{cartCount > 9 ? '9+' : cartCount}</span>
          )}
        </button>
        <button
          onClick={() => dispatch(togglePrescriptionModal(true))}
          className="flex flex-col items-center p-2 text-gray-700 hover:text-blue-600 transition-colors flex-1"
        >
          <div className="p-1.5 bg-white/50 rounded-xl mb-1 shadow-sm border border-white/60">
            <Upload className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold">Upload</span>
        </button>
        <button 
          onClick={() => setIsMobileMenuOpen(true)} 
          className="flex flex-col items-center p-2 text-gray-700 hover:text-blue-600 transition-colors flex-1"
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
