// src/components/Layout/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  HomeIcon,
  UserGroupIcon,
  UserIcon,
  BeakerIcon,
  CubeIcon,
  DocumentTextIcon,
  ShoppingCartIcon,
  DocumentChartBarIcon,
  ClockIcon,
  BuildingOfficeIcon,
  Cog6ToothIcon,
  ChartBarIcon,
  CalendarDaysIcon,
  AdjustmentsHorizontalIcon,
  BookOpenIcon,
  BellIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { sidebarOpen } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    {
      title: 'Dashboard',
      icon: <HomeIcon className="h-5 w-5" />,
      path: '/admin/dashboard'
    },
    {
      title: 'Home Collection',
      icon: <ClockIcon className="h-5 w-5" />,
      path: '/admin/home-collections'
    },
    {
      title: 'User Management',
      icon: <UserGroupIcon className="h-5 w-5" />,
      path: '/admin/users'
    },
    {
      title: 'Doctor Management',
      icon: <UserIcon className="h-5 w-5" />,
      path: '/admin/doctors'
    },
    {
      title: 'Test Management',
      icon: <BeakerIcon className="h-5 w-5" />,
      path: '/admin/tests'
    },
    {
      title: 'Package Management',
      icon: <CubeIcon className="h-5 w-5" />,
      path: '/admin/packages'
    },
    {
      title: 'Order Management',
      icon: <ShoppingCartIcon className="h-5 w-5" />,
      path: '/admin/orders'
    },
    {
      title: 'Prescriptions',
      icon: <DocumentTextIcon className="h-5 w-5" />,
      path: '/admin/prescriptions'
    },
    {
      title: 'Reports',
      icon: <DocumentChartBarIcon className="h-5 w-5" />,
      path: '/admin/reports'
    },
    {
      title: 'Time Slots',
      icon: <ClockIcon className="h-5 w-5" />,
      path: '/admin/timeslots'
    },
    {
      title: 'Branches',
      icon: <BuildingOfficeIcon className="h-5 w-5" />,
      path: '/admin/branches'
    },
    {
      title: 'Coupons',
      icon: <AdjustmentsHorizontalIcon className="h-5 w-5" />,
      path: '/admin/coupons'
    },
    {
      title: 'State & Cities',
      icon: <AdjustmentsHorizontalIcon className="h-5 w-5" />,
      path: '/admin/states'
    },
    {
      title: 'Jobs',
      icon: <DocumentTextIcon className="h-5 w-5" />,
      children: [
        { title: 'Manage Jobs', path: '/admin/jobs' },
        { title: 'Job Applications', path: '/admin/job-applications' }
      ]
    },
    {
      title: 'Content Management',
      icon: <BookOpenIcon className="h-5 w-5" />,
      children: [
        { title: 'About Us', path: '/admin/content/about' },
        { title: 'Testimonials', path: '/admin/content/testimonials' },
        { title: 'Blogs', path: '/admin/blogs' },
        { title: 'Legal Pages', path: '/admin/content/legal' },
        { title: 'Home Page', path: '/admin/content/home' }
      ]
    },
    {
      title: 'Analytics',
      icon: <ChartBarIcon className="h-5 w-5" />,
      path: '/admin/analytics'
    },
    {
      title: 'Notifications',
      icon: <BellIcon className="h-5 w-5" />,
      path: '/admin/notifications'
    },
    {
      title: 'Settings',
      icon: <Cog6ToothIcon className="h-5 w-5" />,
      path: '/admin/settings'
    }
  ];

  if (!sidebarOpen) {
    return (
      <div className="fixed left-0 top-0 h-full w-16 bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-700 z-30">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
        </div>
        <nav className="p-2 space-y-2">
          {menuItems.slice(0, 8).map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-center p-3 rounded-lg ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`
              }
              title={item.title}
            >
              {item.icon}
            </NavLink>
          ))}
        </nav>
      </div>
    );
  }

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-700 z-30 overflow-y-auto">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">M</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Medical Admin</h1>
            <p className="text-sm text-gray-500">Dashboard v1.0</p>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Main Menu
          </h3>
          <nav className="space-y-1">
            {menuItems.map((item, index) => (
              <div key={index}>
                {item.children ? (
                  <div className="mb-2">
                    <div className="flex items-center space-x-3 p-3 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer">
                      {item.icon}
                      <span className="font-medium">{item.title}</span>
                    </div>
                    <div className="ml-8 space-y-1">
                      {item.children.map((child, childIndex) => (
                        <NavLink
                          key={childIndex}
                          to={child.path}
                          className={({ isActive }) =>
                            `block p-2 text-sm rounded ${
                              isActive
                                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`
                          }
                        >
                          {child.title}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ) : (
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 p-3 rounded-lg ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                          : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`
                    }
                  >
                    {item.icon}
                    <span className="font-medium">{item.title}</span>
                  </NavLink>
                )}
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-600 dark:text-blue-400 mb-2">
            Need Help?
          </h4>
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
            Contact support for assistance with the admin panel.
          </p>
          <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded">
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;