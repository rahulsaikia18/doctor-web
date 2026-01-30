// src/pages/admin/AdminDashboard.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getDashboardStats } from '../../redux/slices/adminSlice';
import { 
  UserGroupIcon, 
  ShoppingCartIcon, 
  CurrencyRupeeIcon, 
  DocumentTextIcon,
  DocumentChartBarIcon,
  CalendarDaysIcon,
  UserIcon,
  BeakerIcon,
  CubeIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';

import { Line, Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { dashboardStats, loading } = useSelector((state) => state.admin);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getDashboardStats());
  }, [dispatch]);

  const statsCards = [
    {
      title: 'Total Users',
      value: dashboardStats?.totalUsers || 0,
      icon: <UserGroupIcon className="h-8 w-8 text-blue-500" />,
      color: 'bg-blue-50',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Total Orders',
      value: dashboardStats?.totalOrders || 0,
      icon: <ShoppingCartIcon className="h-8 w-8 text-green-500" />,
      color: 'bg-green-50',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Total Revenue',
      value: `₹${(dashboardStats?.totalRevenue || 0).toLocaleString()}`,
      icon: <CurrencyRupeeIcon className="h-8 w-8 text-purple-500" />,
      color: 'bg-purple-50',
      change: '+15%',
      trend: 'up'
    },
    {
      title: 'Today Orders',
      value: dashboardStats?.todayOrders || 0,
      icon: <ShoppingCartIcon className="h-8 w-8 text-orange-500" />,
      color: 'bg-orange-50',
      change: dashboardStats?.todayOrders > 0 ? '+5%' : '0%',
      trend: dashboardStats?.todayOrders > 0 ? 'up' : 'neutral'
    },
    {
      title: 'Prescriptions',
      value: dashboardStats?.totalPrescriptions || 0,
      icon: <DocumentTextIcon className="h-8 w-8 text-red-500" />,
      color: 'bg-red-50',
      change: '+3%',
      trend: 'up'
    },
    {
      title: 'Pending Orders',
      value: dashboardStats?.pendingOrders || 0,
      icon: <ShoppingCartIcon className="h-8 w-8 text-yellow-500" />,
      color: 'bg-yellow-50',
      change: '-2%',
      trend: 'down'
    }
  ];

  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: [65000, 59000, 80000, 81000, 56000, 55000, 40000],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const orderStatusData = {
    labels: ['Completed', 'Processing', 'Pending', 'Cancelled'],
    datasets: [
      {
        data: [65, 15, 10, 10],
        backgroundColor: [
          'rgb(34, 197, 94)',
          'rgb(59, 130, 246)',
          'rgb(234, 179, 8)',
          'rgb(239, 68, 68)'
        ]
      }
    ]
  };

  const topTestsData = {
    labels: ['Blood Test', 'Sugar Test', 'Liver Test', 'Thyroid Test', 'Vitamin Test'],
    datasets: [
      {
        label: 'Orders',
        data: [120, 98, 76, 65, 54],
        backgroundColor: 'rgba(59, 130, 246, 0.8)'
      }
    ]
  };

  const recentActivities = [
    { id: 1, user: 'John Doe', action: 'placed an order', time: '2 min ago', type: 'order' },
    { id: 2, user: 'Jane Smith', action: 'uploaded prescription', time: '15 min ago', type: 'prescription' },
    { id: 3, user: 'Robert Johnson', action: 'registered as new user', time: '1 hour ago', type: 'user' },
    { id: 4, user: 'Sarah Williams', action: 'downloaded report', time: '2 hours ago', type: 'report' },
    { id: 5, user: 'Mike Brown', action: 'booked appointment', time: '3 hours ago', type: 'appointment' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.fullName || 'Admin'}! 👋</h1>
            <p className="text-blue-100">Here's what's happening with your medical platform today.</p>
          </div>
          <button className="bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium">
            View Reports
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsCards.map((stat, index) => (
          <div key={index} className={`${stat.color} p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{stat.value}</p>
                <div className="flex items-center mt-2">
                  {stat.trend === 'up' ? (
                    <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
                  ) : stat.trend === 'down' ? (
                    <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />
                  ) : null}
                  <span className={`text-sm font-medium ${
                    stat.trend === 'up' ? 'text-green-600' : 
                    stat.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {stat.change} from last month
                  </span>
                </div>
              </div>
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue Overview</h3>
            <select className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 bg-white dark:bg-gray-700">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <div className="h-64">
            <Line 
              data={revenueData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false }
                }
              }}
            />
          </div>
        </div>

        {/* Order Status Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Order Status Distribution</h3>
          <div className="h-64">
            <Pie 
              data={orderStatusData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom' }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Recent Activities & Top Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activities</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg">
                <div className={`p-2 rounded-lg ${
                  activity.type === 'order' ? 'bg-blue-100 text-blue-600' :
                  activity.type === 'prescription' ? 'bg-green-100 text-green-600' :
                  activity.type === 'user' ? 'bg-purple-100 text-purple-600' :
                  'bg-yellow-100 text-yellow-600'
                }`}>
                  {activity.type === 'order' && <ShoppingCartIcon className="h-5 w-5" />}
                  {activity.type === 'prescription' && <DocumentTextIcon className="h-5 w-5" />}
                  {activity.type === 'user' && <UserIcon className="h-5 w-5" />}
                  {activity.type === 'report' && <DocumentChartBarIcon className="h-5 w-5" />}
                  {activity.type === 'appointment' && <CalendarDaysIcon className="h-5 w-5" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    <span className="font-semibold">{activity.user}</span> {activity.action}
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Tests */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Top Performing Tests</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              View Details
            </button>
          </div>
          <div className="h-64">
            <Bar 
              data={topTestsData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    grid: { display: false }
                  },
                  x: {
                    grid: { display: false }
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center justify-center p-4 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
            <BeakerIcon className="h-8 w-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">Add New Test</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors">
            <UserIcon className="h-8 w-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">Add Doctor</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg transition-colors">
            <CubeIcon className="h-8 w-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">Create Package</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-lg transition-colors">
            <DocumentTextIcon className="h-8 w-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">View Reports</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;