import React, { useState } from 'react';
import { Search, Phone, User, ChevronDown, Download, Upload, Menu, X, Globe, Package, MapPin, Stethoscope, Building, Info } from 'lucide-react';

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('Assam');
  const [language, setLanguage] = useState('English');
  const [activeDropdown, setActiveDropdown] = useState(null);

  // Dark blue theme with minimal styling
  const theme = {
    bg: 'bg-gray-50',
    text: 'text-gray-900',
    hover: 'hover:bg-gray-100',
    border: 'border-gray-200',
    primary: 'text-blue-900 hover:text-blue-700 font-semibold',
    secondary: 'text-blue-900 hover:text-blue-700 font-semibold',
    dropdown: 'bg-white border border-gray-200 shadow-xl rounded-xl',
    icon: 'text-gray-700',
    accent: 'text-blue-900',
    darkBlue: 'text-blue-900',
  };

  const handleCall = () => {
    window.open('tel:+1234567890');
  };

  const toggleLanguage = () => {
    setLanguage(language === 'English' ? 'বাংলা' : 'English');
  };

  const packagesItems = [
    { name: 'Basic Health Package', tests: '25 Tests', link: '/packages/basic' },
    { name: 'Premium Wellness Package', tests: '50+ Tests', link: '/packages/premium' },
    { name: 'Family Health Package', tests: 'Family Screening', link: '/packages/family' },
    { name: 'Corporate Package', tests: 'Employee Health', link: '/packages/corporate' },
    { name: 'Senior Citizen Package', tests: 'Specialized Tests', link: '/packages/senior' },
    { name: 'Women Wellness Package', tests: 'Female Health', link: '/packages/women' }
  ];

  const doctorsItems = [
    { name: 'General Physician', specialization: 'Primary Care', link: '/doctors/general-physician' },
    { name: 'Cardiologist', specialization: 'Heart Specialist', link: '/doctors/cardiologist' },
    { name: 'Neurologist', specialization: 'Brain & Nerves', link: '/doctors/neurologist' },
    { name: 'Orthopedic', specialization: 'Bones & Joints', link: '/doctors/orthopedic' },
    { name: 'Gynecologist', specialization: 'Women Health', link: '/doctors/gynecologist' },
    { name: 'Pediatrician', specialization: 'Child Specialist', link: '/doctors/pediatrician' }
  ];

  const testItems = [
    { name: 'Blood Tests', category: 'Routine', link: '/tests/blood' },
    { name: 'Diabetes Tests', category: 'Sugar Levels', link: '/tests/diabetes' },
    { name: 'Thyroid Tests', category: 'Hormone', link: '/tests/thyroid' },
    { name: 'Liver Function Test', category: 'LFT', link: '/tests/liver' },
    { name: 'Kidney Function Test', category: 'KFT', link: '/tests/kidney' },
    { name: 'Cancer Screening', category: 'Oncology', link: '/tests/cancer' }
  ];

  const branchesItems = [
    { name: 'Main Branch', location: 'Delhi', link: '/branches/delhi' },
    { name: 'Central Lab', location: 'Mumbai', link: '/branches/mumbai' },
    { name: 'North Branch', location: 'Chandigarh', link: '/branches/chandigarh' },
    { name: 'South Branch', location: 'Bangalore', link: '/branches/bangalore' },
    { name: 'East Branch', location: 'Kolkata', link: '/branches/kolkata' },
    { name: 'West Branch', location: 'Ahmedabad', link: '/branches/ahmedabad' }
  ];

  const aboutItems = [
    { name: 'About Company', link: '/about-us' },
    { name: 'Our Mission', link: '/about-us#mission' },
    { name: 'Quality Standards', link: '/about-us#quality' },
    { name: 'Awards & Recognition', link: '/about-us#awards' },
    { name: 'Careers', link: '/about-us#careers' },
    { name: 'Contact Us', link: '/about-us#contact' }
  ];

  const handleDropdownEnter = (dropdownName) => {
    setActiveDropdown(dropdownName);
  };

  const handleDropdownLeave = () => {
    setActiveDropdown(null);
  };

  return (
    <nav className={`${theme.bg} ${theme.text} font-sans shadow-lg sticky top-0 left-0 w-full z-50`}>
      <div className="container mx-auto px-4">
        {/* Top Line - Reduced height */}
        <div className="flex items-center justify-between py-3 border-b border-gray-200">
          {/* Logo - Increased width on laptop */}
          <div className="flex items-center">
            <img 
              src="https://www.andacademy.com/resources/wp-content/uploads/2023/10/image4-653b766d5bf1a.webp" 
              alt="Logo" 
              className="h-10 w-10 md:h-12 md:w-12 lg:h-14 lg:w-14 object-contain"
            />
            <span className="ml-3 text-xl font-bold text-blue-900 hidden md:block">Pathkind Labs</span>
          </div>

          {/* Right Side Actions - Mobile/Tablet */}
          <div className="flex md:hidden items-center space-x-3">
            <button className={`flex items-center p-2 rounded-lg ${theme.hover}`}>
              <Search className="h-5 w-5 ${theme.icon}" />
            </button>
            <button className={`flex items-center p-2 rounded-lg ${theme.hover}`}>
              <User className="h-5 w-5 ${theme.icon}" />
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Desktop Search Bar with Location */}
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
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <MapPin className="h-4 w-4 text-gray-500" />
              </div>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="appearance-none py-2.5 pl-10 pr-10 rounded-r-xl bg-white border border-gray-300 border-l-0 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Assam">Assam</option>
                <option value="Bihar">Bihar</option>
                <option value="West Bengal">West Bengal</option>
                <option value="Delhi">Delhi</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Bangalore">Bangalore</option>
              </select>
              <ChevronDown className="absolute right-3.5 top-2.5 h-4 w-4 text-gray-500 pointer-events-none" />
            </div>
          </div>

          {/* Desktop Right Side Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <button 
              onClick={toggleLanguage}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200`}
              title={`Switch to ${language === 'English' ? 'বাংলা' : 'English'}`}
            >
              <Globe className="h-4.5 w-4.5 ${theme.icon}" />
              <span className="text-sm font-medium text-gray-700">{language}</span>
            </button>

            <button 
              onClick={handleCall}
              className={`flex items-center space-x-3 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 group`}
            >
              <Phone className="h-4.5 w-4.5 ${theme.icon} relative z-10" />
              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900">Call Now</div>
                <div className="text-xs text-gray-600">+1-234-567-890</div>
              </div>
            </button>

            <button className={`flex items-center space-x-3 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200`}>
              <User className="h-4.5 w-4.5 ${theme.icon}" />
              <span className="text-sm font-bold ${theme.darkBlue}">Sign In</span>
            </button>
          </div>
        </div>

        {/* Bottom Line - Desktop Navigation */}
        <div className="hidden md:flex items-center justify-between py-2">
          {/* Left Side: All Dropdowns */}
          <div className="flex items-center space-x-4">
            {/* About Us Dropdown */}
            <div 
              className="relative group"
              onMouseEnter={() => handleDropdownEnter('about')}
              onMouseLeave={handleDropdownLeave}
            >
              <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 ${activeDropdown === 'about' ? 'bg-gray-100' : ''}`}>
                <Info className="h-4.5 w-4.5 ${theme.icon}" />
                <span className="font-medium text-gray-900">About Us</span>
                <ChevronDown className="h-4 w-4 ${theme.icon} transform transition-transform duration-200" />
              </button>
              <div className={`absolute ${theme.dropdown} min-w-64 py-2 mt-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0`}>
                {aboutItems.map((item, index) => (
                  <a 
                    key={index} 
                    href={item.link}
                    className={`block px-5 py-3 ${theme.hover} transition-colors duration-150 ${index === 0 ? 'rounded-t-xl' : ''} ${index === aboutItems.length - 1 ? 'rounded-b-xl' : ''}`}
                  >
                    <span className="text-gray-800">{item.name}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Branches Dropdown */}
            <div 
              className="relative group"
              onMouseEnter={() => handleDropdownEnter('branches')}
              onMouseLeave={handleDropdownLeave}
            >
              <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 ${activeDropdown === 'branches' ? 'bg-gray-100' : ''}`}>
                <Building className="h-4.5 w-4.5 ${theme.icon}" />
                <span className="font-medium text-gray-900">Branches</span>
                <ChevronDown className="h-4 w-4 ${theme.icon} transform transition-transform duration-200" />
              </button>
              <div className={`absolute ${theme.dropdown} min-w-64 py-2 mt-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0`}>
                {branchesItems.map((item, index) => (
                  <a 
                    key={index} 
                    href={item.link}
                    className={`block px-5 py-3 ${theme.hover} transition-colors duration-150 ${index === 0 ? 'rounded-t-xl' : ''} ${index === branchesItems.length - 1 ? 'rounded-b-xl' : ''}`}
                  >
                    <div>
                      <div className="font-medium text-gray-800">{item.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{item.location}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Doctors Dropdown */}
            <div 
              className="relative group"
              onMouseEnter={() => handleDropdownEnter('doctors')}
              onMouseLeave={handleDropdownLeave}
            >
              <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 ${activeDropdown === 'doctors' ? 'bg-gray-100' : ''}`}>
                <Stethoscope className="h-4.5 w-4.5 ${theme.icon}" />
                <span className="font-medium text-gray-900">Doctors</span>
                <ChevronDown className="h-4 w-4 ${theme.icon} transform transition-transform duration-200" />
              </button>
              <div className={`absolute ${theme.dropdown} min-w-64 py-2 mt-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0`}>
                {doctorsItems.map((item, index) => (
                  <a 
                    key={index} 
                    href={item.link}
                    className={`block px-5 py-3 ${theme.hover} transition-colors duration-150 ${index === 0 ? 'rounded-t-xl' : ''} ${index === doctorsItems.length - 1 ? 'rounded-b-xl' : ''}`}
                  >
                    <div>
                      <div className="font-medium text-gray-800">{item.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{item.specialization}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Packages Dropdown (without icon) */}
            <div 
              className="relative group"
              onMouseEnter={() => handleDropdownEnter('packages')}
              onMouseLeave={handleDropdownLeave}
            >
              <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 ${activeDropdown === 'packages' ? 'bg-gray-100' : ''}`}>
                <span className="font-medium text-gray-900">Packages</span>
                <ChevronDown className="h-4 w-4 ${theme.icon} transform transition-transform duration-200" />
              </button>
              <div className={`absolute ${theme.dropdown} min-w-64 py-2 mt-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0`}>
                {packagesItems.map((item, index) => (
                  <a 
                    key={index} 
                    href={item.link}
                    className={`block px-5 py-3 ${theme.hover} transition-colors duration-150 ${index === 0 ? 'rounded-t-xl' : ''} ${index === packagesItems.length - 1 ? 'rounded-b-xl' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-800">{item.name}</div>
                        <div className="text-xs text-gray-500 mt-1">{item.tests}</div>
                      </div>
                      <span className="text-xs font-medium bg-blue-50 text-blue-600 px-2 py-1 rounded-lg">
                        View
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Tests Dropdown */}
            <div 
              className="relative group"
              onMouseEnter={() => handleDropdownEnter('tests')}
              onMouseLeave={handleDropdownLeave}
            >
              <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 ${activeDropdown === 'tests' ? 'bg-gray-100' : ''}`}>
                <span className="font-medium text-gray-900">Tests</span>
                <ChevronDown className="h-4 w-4 ${theme.icon} transform transition-transform duration-200" />
              </button>
              <div className={`absolute ${theme.dropdown} min-w-64 py-2 mt-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0`}>
                {testItems.map((item, index) => (
                  <a 
                    key={index} 
                    href={item.link}
                    className={`block px-5 py-3 ${theme.hover} transition-colors duration-150 ${index === 0 ? 'rounded-t-xl' : ''} ${index === testItems.length - 1 ? 'rounded-b-xl' : ''}`}
                  >
                    <div>
                      <div className="font-medium text-gray-800">{item.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{item.category}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side: Download Report & Upload Prescription */}
          <div className="flex items-center space-x-6">
            <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}>
              <Download className="h-4.5 w-4.5" />
              <span>Download Report</span>
            </button>
            <button className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}>
              <Upload className="h-4.5 w-4.5" />
              <span>Upload Prescription</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className={`md:hidden bg-white border-t ${theme.border} py-6 px-4`}>
          {/* Mobile Search with Location */}
          <div className="mb-6 space-y-4">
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
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <MapPin className="h-4 w-4 text-gray-500" />
              </div>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full pl-11 pr-10 py-3 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Assam">Assam</option>
                <option value="Bihar">Bihar</option>
                <option value="West Bengal">West Bengal</option>
                <option value="Delhi">Delhi</option>
              </select>
            </div>
          </div>

          {/* Mobile Menu Sections */}
          <div className="space-y-6">
            {/* About Us Section */}
            <div>
              <a href="/about-us" className="font-semibold ${theme.darkBlue} px-2 py-2 flex items-center">
                <Info className="h-5 w-5 mr-2" />
                About Us
              </a>
              <div className="space-y-1">
                {aboutItems.map((item, index) => (
                  <a key={index} href={item.link} className={`block px-4 py-3 rounded-xl ${theme.hover} text-gray-800 transition-colors duration-150`}>
                    {item.name}
                  </a>
                ))}
              </div>
            </div>

            {/* Branches Section */}
            <div>
              <a href="/branches" className="font-semibold ${theme.darkBlue} px-2 py-2 flex items-center">
                <Building className="h-5 w-5 mr-2" />
                Branches
              </a>
              <div className="space-y-1">
                {branchesItems.map((item, index) => (
                  <a key={index} href={item.link} className={`block px-4 py-3 rounded-xl ${theme.hover} text-gray-800 transition-colors duration-150`}>
                    <div className="flex justify-between items-center">
                      <span>{item.name}</span>
                      <span className="text-sm text-gray-500">{item.location}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Doctors Section */}
            <div>
              <a href="/doctors" className="font-semibold ${theme.darkBlue} px-2 py-2 flex items-center">
                <Stethoscope className="h-5 w-5 mr-2" />
                Doctors
              </a>
              <div className="space-y-1">
                {doctorsItems.map((item, index) => (
                  <a key={index} href={item.link} className={`block px-4 py-3 rounded-xl ${theme.hover} text-gray-800 transition-colors duration-150`}>
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-gray-500">{item.specialization}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Packages Section (without icon) */}
            <div>
              <a href="/packages" className="font-semibold ${theme.darkBlue} px-2 py-2">
                Packages
              </a>
              <div className="space-y-1">
                {packagesItems.map((item, index) => (
                  <a key={index} href={item.link} className={`block px-4 py-3 rounded-xl ${theme.hover} text-gray-800 transition-colors duration-150`}>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-gray-500">{item.tests}</div>
                      </div>
                      <span className="text-xs font-medium bg-blue-50 text-blue-600 px-2 py-1 rounded-lg">
                        View
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Tests Section */}
            <div>
              <a href="/tests" className="font-semibold ${theme.darkBlue} px-2 py-2">
                Tests
              </a>
              <div className="space-y-1">
                {testItems.map((item, index) => (
                  <a key={index} href={item.link} className={`block px-4 py-3 rounded-xl ${theme.hover} text-gray-800 transition-colors duration-150`}>
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-gray-500">{item.category}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile Language Toggle */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button 
              onClick={toggleLanguage}
              className={`flex items-center justify-between w-full py-3 px-4 rounded-xl ${theme.hover} transition-colors duration-200`}
            >
              <div className="flex items-center space-x-3">
                <Globe className="h-5 w-5 ${theme.icon}" />
                <span className="font-medium text-gray-800">Language</span>
              </div>
              <span className="font-bold ${theme.darkBlue}">{language === 'English' ? 'বাংলা' : 'English'}</span>
            </button>
          </div>

          {/* Mobile Call Now */}
          <div className="mt-4">
            <button 
              onClick={handleCall}
              className={`flex items-center justify-between w-full py-3 px-4 rounded-xl ${theme.hover} transition-colors duration-200`}
            >
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 ${theme.icon}" />
                <div className="text-left">
                  <div className="font-semibold text-gray-900">Call Now</div>
                  <div className="text-sm text-gray-600">+1-234-567-890</div>
                </div>
              </div>
            </button>
          </div>

          {/* Mobile Action Buttons */}
          <div className="space-y-3 mt-6">
            <button className={`flex items-center space-x-3 w-full py-3 px-4 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}>
              <Download className="h-5 w-5" />
              <span>Download Report</span>
            </button>
            <button className={`flex items-center space-x-3 w-full py-3 px-4 rounded-xl ${theme.hover} transition-all duration-200 font-bold ${theme.darkBlue}`}>
              <Upload className="h-5 w-5" />
              <span>Upload Prescription</span>
            </button>
          </div>

          {/* Mobile Sign In */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button className={`flex items-center justify-center space-x-3 w-full py-3 rounded-xl ${theme.hover} font-bold ${theme.darkBlue}`}>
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