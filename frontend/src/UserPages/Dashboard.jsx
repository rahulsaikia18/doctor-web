import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Download,
  TrendingUp,
  Plus,
  FileDown,
  User,
  ClipboardList,
  ArrowRight,
  Activity,
  Calendar,
  Star,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import userApi from '../services/userApi';
import toast from 'react-hot-toast';

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState({
    totalOrders: 0,
    totalReports: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await userApi.getDashboardStats();
        if (response.success && response.stats) {
          setDashboardStats({
            totalOrders: response.stats.totalOrders || 0,
            totalReports: response.stats.totalReports || 0,
          });
        }
      } catch {
        toast.error('Failed to fetch dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const stats = [
    {
      id: 1,
      title: 'Total Orders',
      value: dashboardStats.totalOrders,
      icon: ShoppingBag,
      gradient: 'from-blue-500 to-indigo-600',
      lightBg: 'bg-blue-50',
      lightText: 'text-blue-600',
      description: 'Orders placed so far',
      onClick: () => navigate('/orders'),
    },
    {
      id: 2,
      title: 'My Reports',
      value: dashboardStats.totalReports,
      icon: Download,
      gradient: 'from-emerald-500 to-teal-600',
      lightBg: 'bg-emerald-50',
      lightText: 'text-emerald-600',
      description: 'Reports available',
      onClick: () => navigate('/reports'),
    },
  ];

  const quickActions = [
    {
      id: 1,
      title: 'Book a Test',
      subtitle: 'Browse 100+ diagnostic tests',
      icon: Plus,
      gradient: 'from-blue-600 to-indigo-600',
      onClick: () => navigate('/'),
    },
    {
      id: 2,
      title: 'Order History',
      subtitle: 'View all your past orders',
      icon: ClipboardList,
      gradient: 'from-purple-600 to-pink-600',
      onClick: () => navigate('/orders'),
    },
    {
      id: 3,
      title: 'Download Reports',
      subtitle: 'Access your test reports',
      icon: FileDown,
      gradient: 'from-emerald-600 to-teal-600',
      onClick: () => navigate('/reports'),
    },
    {
      id: 4,
      title: 'My Profile',
      subtitle: 'Update your information',
      icon: User,
      gradient: 'from-orange-500 to-amber-500',
      onClick: () => navigate('/profile'),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0f1c3f] via-[#1a3166] to-[#1e4080] rounded-2xl p-6 lg:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Star size={16} className="text-yellow-400 fill-yellow-400" />
            <span className="text-blue-200 text-sm font-medium">Welcome back</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold mb-1">
            {user?.fullName || user?.name || 'Hello, User'} 👋
          </h1>
          <p className="text-blue-200 text-sm mb-5">
            Here's a quick overview of your health diagnostics.
          </p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-blue-700 font-semibold rounded-xl text-sm hover:bg-blue-50 transition shadow-lg"
          >
            <Plus size={16} />
            Place New Order
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.id}
              onClick={stat.onClick}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 hover:-translate-y-0.5 group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-md`}>
                  <Icon size={22} className="text-white" />
                </div>
                <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                  <TrendingUp size={14} />
                  <span>Active</span>
                </div>
              </div>
              <p className="text-3xl font-extrabold text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm font-semibold text-gray-700">{stat.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">{stat.description}</p>
              <div className={`mt-4 flex items-center gap-1 text-xs font-semibold ${stat.lightText} group-hover:gap-2 transition-all`}>
                <span>View details</span>
                <ArrowRight size={12} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <Activity size={18} className="text-blue-600" />
          <h2 className="text-lg font-bold text-gray-800">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={action.onClick}
                className="group text-left p-4 rounded-xl border-2 border-gray-100 hover:border-blue-200 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow mb-3`}>
                  <Icon size={18} className="text-white" />
                </div>
                <p className="font-semibold text-gray-800 text-sm mb-0.5">{action.title}</p>
                <p className="text-xs text-gray-400">{action.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Info card */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
          <Calendar size={18} className="text-white" />
        </div>
        <div>
          <p className="font-semibold text-blue-800 text-sm">Home Sample Collection Available</p>
          <p className="text-blue-600 text-xs mt-0.5">
            We collect samples at your doorstep. Book a test and select "Home Collection" during checkout.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;