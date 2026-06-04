import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getDashboardStats } from '../../redux/slices/adminSlice';
import {
  UserGroupIcon,
  ShoppingCartIcon,
  CurrencyRupeeIcon,
  DocumentTextIcon,
  BeakerIcon,
  UserIcon,
  CubeIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
} from 'chart.js';
import { Line, Pie, Bar } from 'react-chartjs-2';
import StatCard from '../common/StatCard';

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
  const [timeRange, setTimeRange] = useState('week');

  useEffect(() => {
    dispatch(getDashboardStats());
  }, [dispatch]);

  // Placeholder chart data (replace with real data when available)
  const revenueData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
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
        backgroundColor: ['#22c55e', '#3b82f6', '#eab308', '#ef4444']
      }
    ]
  };

  const topTestsData = {
    labels: ['Blood Test', 'Sugar Test', 'Liver Test', 'Thyroid', 'Vitamin'],
    datasets: [
      {
        label: 'Orders',
        data: [120, 98, 76, 65, 54],
        backgroundColor: '#3b82f6'
      }
    ]
  };

  // Build stats cards from real dashboardStats
  const statsCards = dashboardStats ? [
    {
      title: 'Total Users',
      value: dashboardStats.totalUsers,
      icon: UserGroupIcon,
      color: 'bg-blue-500',
      description: `${dashboardStats.totalUsers} registered`
    },
    {
      title: 'Total Orders',
      value: dashboardStats.totalOrders,
      icon: ShoppingCartIcon,
      color: 'bg-green-500',
      description: `${dashboardStats.pendingOrders} pending`
    },
    {
      title: 'Total Revenue',
      value: `₹${dashboardStats.totalRevenue?.toLocaleString() || 0}`,
      icon: CurrencyRupeeIcon,
      color: 'bg-purple-500',
      description: 'Lifetime earnings'
    },
    {
      title: "Today's Orders",
      value: dashboardStats.todayOrders,
      icon: ShoppingCartIcon,
      color: 'bg-orange-500',
      description: 'New orders today'
    },
    {
      title: 'Prescriptions',
      value: dashboardStats.totalPrescriptions,
      icon: DocumentTextIcon,
      color: 'bg-red-500',
      description: 'Uploaded'
    },
    {
      title: 'Doctors',
      value: dashboardStats.totalDoctors,
      icon: UserIcon,
      color: 'bg-indigo-500',
      description: 'Registered'
    },
    {
      title: 'Tests',
      value: dashboardStats.totalTests,
      icon: BeakerIcon,
      color: 'bg-pink-500',
      description: 'Available tests'
    }
  ] : [];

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
            <p className="text-blue-100">Here's what's happening with your platform today.</p>
          </div>
          <button className="bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium">
            Download Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, idx) => (
          <StatCard key={idx} {...stat} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue Overview</h3>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border rounded px-2 py-1 text-sm"
            >
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
              <option value="year">Last 12 months</option>
            </select>
          </div>
          <div className="h-64">
            <Line
              data={revenueData}
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
            />
          </div>
        </div>

        {/* Order Status Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Order Status Distribution</h3>
          <div className="h-64">
            <Pie
              data={orderStatusData}
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
            />
          </div>
        </div>
      </div>

      {/* Top Tests */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Performing Tests</h3>
        <div className="h-64">
          <Bar
            data={topTestsData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true } }
            }}
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition">
            <BeakerIcon className="h-8 w-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium">Add Test</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition">
            <UserIcon className="h-8 w-8 text-green-600 mb-2" />
            <span className="text-sm font-medium">Add Doctor</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition">
            <CubeIcon className="h-8 w-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium">Create Package</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition">
            <DocumentTextIcon className="h-8 w-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium">View Reports</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;