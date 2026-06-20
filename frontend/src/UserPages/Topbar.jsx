import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  User,
  ShoppingBag,
  Users,
  Download,
  MapPin,
  Settings,
  HelpCircle,
  FileText
} from 'lucide-react';

const Topbar = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    { id: 1, name: 'Home', icon: Home, path: '/dashboard' },
    { id: 2, name: 'Profile', icon: User, path: '/profile' },
    { id: 3, name: 'Orders', icon: ShoppingBag, path: '/orders' },
    { id: 4, name: 'Patients', icon: Users, path: '/members' },
    { id: 5, name: 'Address', icon: MapPin, path: '/address' },
    { id: 6, name: 'Reports', icon: Download, path: '/reports' },
  ];

  const dropdownItems = [
    { id: 1, name: 'Settings', icon: Settings, path: '/settings' },
    { id: 2, name: 'Help & Support', icon: HelpCircle, path: '/help' },
    { id: 3, name: 'Documents', icon: FileText, path: '/documents' },
  ];

  return (
    <>
      {/* Desktop Navigation Bar */}
      <div className="hidden lg:block bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-Centre space-x-1 py-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-Centre px-3 py-2 rounded-md
                    transition-all duration-150 text-sm
                    ${isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    }
                  `}
                >
                  <Icon size={16} className="mr-2" />
                  <span className="font-medium">{item.name}</span>
                  {isActive && (
                    <span className="ml-2 w-1.5 h-1.5 bg-blue-300 rounded-full animate-pulse" />
                  )}
                </NavLink>
              );
            })}

            {/* More Options Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`
                  flex items-Centre px-3 py-2 rounded-md
                  transition-all duration-150 text-sm
                  ${isDropdownOpen || dropdownItems.some(item => location.pathname === item.path)
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }
                `}
              >
                <Settings size={16} className="mr-2" />
                <span className="font-medium">More</span>
                <span className="ml-1 text-gray-500">▼</span>
              </button>

              {isDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsDropdownOpen(false)}
                  />
                  <div className="absolute left-0 mt-1 w-48 py-2 bg-white rounded-md shadow-lg border border-gray-200 z-40">
                    {dropdownItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.path;

                      return (
                        <NavLink
                          key={item.id}
                          to={item.path}
                          className={`
                            flex items-Centre px-4 py-2 rounded
                            transition-colors duration-150 text-sm
                            ${isActive
                              ? 'bg-blue-50 text-blue-600'
                              : 'text-gray-600 hover:bg-gray-100'
                            }
                          `}
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          <Icon size={14} className="mr-3" />
                          <span>{item.name}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden bg-white border-b border-gray-200">
        <div className="px-4 py-2">
          <div className="flex items-Centre justify-between">
            <div className="text-sm font-medium text-gray-700">
              Dashboard Navigation
            </div>
            <div className="relative">
              <select
                value={location.pathname}
                onChange={(e) => window.location.href = e.target.value}
                className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
              >
                <option value="" disabled>Select page</option>
                {menuItems.map((item) => (
                  <option key={item.id} value={item.path}>
                    {item.name}
                  </option>
                ))}
                {dropdownItems.map((item) => (
                  <option key={item.id} value={item.path}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Topbar;