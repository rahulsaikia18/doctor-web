import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { toggleSidebar } from '../../redux/slices/uiSlice';
import {
  LayoutDashboard,
  Users,
  UserCog,
  FlaskConical,
  Package,
  ShoppingCart,
  FileText,
  BarChart2,
  Clock,
  Building2,
  Tag,
  MapPin,
  Briefcase,
  BookOpen,
  Settings,
  ChevronRight,
  ChevronDown,
  ClipboardList,
  X,
  Menu
} from 'lucide-react';

const menuItems = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    path: '/admin/dashboard'
  },
  {
    title: 'Home Collections',
    icon: ClipboardList,
    path: '/admin/home-collections'
  },
  {
    title: 'User Management',
    icon: Users,
    path: '/admin/users'
  },
  {
    title: 'Doctor Management',
    icon: UserCog,
    path: '/admin/doctors'
  },
  {
    title: 'Test Management',
    icon: FlaskConical,
    children: [
      { title: 'All Tests', path: '/admin/tests' },
      { title: 'Body Organs', path: '/admin/organs' }
    ]
  },
  {
    title: 'Package Management',
    icon: Package,
    path: '/admin/packages'
  },
  {
    title: 'Order Management',
    icon: ShoppingCart,
    path: '/admin/orders'
  },
  {
    title: 'Prescriptions',
    icon: FileText,
    path: '/admin/prescriptions'
  },
  {
    title: 'Reports',
    icon: BarChart2,
    path: '/admin/reports'
  },
  {
    title: 'Time Slots',
    icon: Clock,
    path: '/admin/timeslots'
  },
  {
    title: 'Branches',
    icon: Building2,
    path: '/admin/branches'
  },
  {
    title: 'Coupons',
    icon: Tag,
    path: '/admin/coupons'
  },
  {
    title: 'State & Cities',
    icon: MapPin,
    path: '/admin/states'
  },
  {
    title: 'Jobs',
    icon: Briefcase,
    children: [
      { title: 'Manage Jobs', path: '/admin/jobs' },
      { title: 'Applications', path: '/admin/job-applications' }
    ]
  },
  {
    title: 'Content',
    icon: BookOpen,
    children: [
      { title: 'Blogs', path: '/admin/blogs' },
      { title: 'Home Content', path: '/admin/content/home' }
    ]
  },
  // {
  //   title: 'Settings',
  //   icon: Settings,
  //   path: '/admin/settings'
  // }
];

const SidebarItem = ({ item, isCollapsed }) => {
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(() => {
    if (item.children) {
      return item.children.some(child => location.pathname === child.path);
    }
    return false;
  });

  const Icon = item.icon;
  const isChildActive = item.children?.some(child => location.pathname === child.path);

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
            ${isChildActive
              ? 'bg-blue-50 text-blue-700'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          title={isCollapsed ? item.title : undefined}
        >
          <Icon className={`h-4.5 w-4.5 flex-shrink-0 ${isChildActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-gray-700'}`} size={18} />
          {!isCollapsed && (
            <>
              <span className="flex-1 text-left">{item.title}</span>
              {isExpanded
                ? <ChevronDown size={14} className="flex-shrink-0 text-gray-400" />
                : <ChevronRight size={14} className="flex-shrink-0 text-gray-400" />
              }
            </>
          )}
        </button>
        {!isCollapsed && isExpanded && (
          <div className="mt-1 ml-4 pl-4 border-l-2 border-gray-100 space-y-0.5">
            {item.children.map((child, idx) => (
              <NavLink
                key={idx}
                to={child.path}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-600 text-white font-medium shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                {child.title}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.path}
      end={item.path === '/admin/dashboard'}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
        ${isActive
          ? 'bg-blue-600 text-white shadow-sm'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`
      }
      title={isCollapsed ? item.title : undefined}
    >
      {({ isActive }) => (
        <>
          <Icon size={18} className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-700'}`} />
          {!isCollapsed && <span>{item.title}</span>}
        </>
      )}
    </NavLink>
  );
};

const Sidebar = () => {
  const { sidebarOpen } = useSelector((state) => state.ui);
  const dispatch = useDispatch();
  // Use sidebarOpen as "expanded" — false = collapsed icon mode
  const isCollapsed = !sidebarOpen;

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-30 flex flex-col transition-all duration-300 shadow-sm
          ${isCollapsed ? 'w-16' : 'w-64'}`}
      >
        {/* Brand Header */}
        <div className={`flex items-center h-16 border-b border-gray-100 flex-shrink-0 ${isCollapsed ? 'justify-center px-2' : 'px-4 gap-3'}`}>
          <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">D</span>
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-900 leading-tight truncate">Dupleix Admin</p>
              <p className="text-xs text-gray-400 truncate">Management Panel</p>
            </div>
          )}
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => dispatch(toggleSidebar())}
          className={`absolute -right-3 top-[72px] h-6 w-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50 transition-colors z-40`}
        >
          {isCollapsed
            ? <ChevronRight size={12} className="text-gray-500" />
            : <ChevronDown size={12} className="text-gray-500 rotate-90" />
          }
        </button>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
          {!isCollapsed && (
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-3">Main Menu</p>
          )}
          {menuItems.map((item, index) => (
            <SidebarItem key={index} item={item} isCollapsed={isCollapsed} />
          ))}
        </nav>

        {/* Footer */}
        {!isCollapsed && (
          <div className="p-4 border-t border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-gray-50">
              <div className="h-7 w-7 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-700 font-bold text-xs">A</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">Administrator</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;