import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getDashboardStats } from '../../redux/slices/adminSlice';
import { useNavigate } from 'react-router-dom';
import {
  UserGroupIcon,
  ShoppingCartIcon,
  CurrencyRupeeIcon,
  DocumentTextIcon,
  BeakerIcon,
  UserIcon,
  CubeIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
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
  BarElement,
  Filler,
} from 'chart.js';
import { Line, Pie, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, ArcElement, Filler
);

// ── helpers ─────────────────────────────────────────────────────────────────
const statusColor = {
  completed: 'bg-green-100 text-green-700',
  processing: 'bg-blue-100 text-blue-700',
  pending:    'bg-yellow-100 text-yellow-700',
  cancelled:  'bg-red-100 text-red-700',
};

const fmt = (n) => (n ?? 0).toLocaleString('en-IN');

// ── StatCard ─────────────────────────────────────────────────────────────────
function StatCard({ title, value, subtitle, icon: Icon, gradient, loading }) {
  return (
    <div className={`rounded-2xl p-5 text-white bg-gradient-to-br ${gradient} shadow-lg`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-white/80">{title}</p>
          {loading ? (
            <div className="mt-2 h-8 w-24 bg-white/30 rounded animate-pulse" />
          ) : (
            <p className="mt-1 text-3xl font-extrabold tracking-tight">{value}</p>
          )}
          {subtitle && <p className="mt-1 text-xs text-white/70">{subtitle}</p>}
        </div>
        <div className="p-3 bg-white/20 rounded-xl">
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { dashboardStats: stats, dashboardCharts: charts, dashboardRecentOrders: recentOrders, loading } = useSelector(s => s.admin);

  useEffect(() => { dispatch(getDashboardStats()); }, [dispatch]);

  // ── Revenue chart ─────────────────────────────────────────────
  const revenueChartData = {
    labels: charts?.revenue?.labels || ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: charts?.revenue?.revenue || [0,0,0,0,0,0,0],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.12)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointRadius: 4,
      },
    ],
  };

  const ordersChartData = {
    labels: charts?.revenue?.labels || ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    datasets: [
      {
        label: 'Orders',
        data: charts?.revenue?.orders || [0,0,0,0,0,0,0],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139,92,246,0.12)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointRadius: 4,
      },
    ],
  };

  // ── Order status pie ──────────────────────────────────────────
  const orderStatusData = {
    labels: charts?.orderStatus?.labels || ['Completed','Processing','Pending','Cancelled'],
    datasets: [{
      data: charts?.orderStatus?.data || [0,0,0,0],
      backgroundColor: ['#22c55e','#3b82f6','#eab308','#ef4444'],
      borderWidth: 2,
      borderColor: '#fff',
    }],
  };

  // ── Top tests bar ─────────────────────────────────────────────
  const topTestsChartData = {
    labels: charts?.topTests?.labels?.length ? charts.topTests.labels : ['No data'],
    datasets: [{
      label: 'Orders',
      data: charts?.topTests?.data?.length ? charts.topTests.data : [0],
      backgroundColor: [
        'rgba(59,130,246,0.8)',
        'rgba(139,92,246,0.8)',
        'rgba(34,197,94,0.8)',
        'rgba(234,179,8,0.8)',
        'rgba(239,68,68,0.8)',
      ],
      borderRadius: 6,
    }],
  };

  const chartOpts = (title) => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, title: { display: false } },
    scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: '#f3f4f6' } } },
  });

  return (
    <div className="space-y-6 pb-8">

      {/* ── Stat Cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard loading={loading} title="Total Users"    value={fmt(stats?.totalUsers)}    subtitle="Registered accounts"   icon={UserGroupIcon}     gradient="from-blue-500 to-blue-700" />
        <StatCard loading={loading} title="Total Orders"   value={fmt(stats?.totalOrders)}   subtitle={`${fmt(stats?.pendingOrders)} pending`} icon={ShoppingCartIcon} gradient="from-violet-500 to-violet-700" />
        <StatCard loading={loading} title="Total Revenue"  value={`₹${fmt(stats?.totalRevenue)}`} subtitle="Completed payments" icon={CurrencyRupeeIcon}  gradient="from-emerald-500 to-emerald-700" />
        <StatCard loading={loading} title="Today's Orders" value={fmt(stats?.todayOrders)}   subtitle="New orders today"      icon={ClockIcon}         gradient="from-orange-500 to-orange-700" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard loading={loading} title="Prescriptions"  value={fmt(stats?.totalPrescriptions)} subtitle="Uploaded"          icon={DocumentTextIcon}  gradient="from-rose-500 to-rose-700" />
        <StatCard loading={loading} title="Doctors"        value={fmt(stats?.totalDoctors)}  subtitle="Registered"            icon={UserIcon}          gradient="from-indigo-500 to-indigo-700" />
        <StatCard loading={loading} title="Tests"          value={fmt(stats?.totalTests)}    subtitle="Available"             icon={BeakerIcon}        gradient="from-pink-500 to-pink-700" />
        <StatCard loading={loading} title="Packages"       value={fmt(stats?.totalPackages)} subtitle="Available"             icon={CubeIcon}          gradient="from-teal-500 to-teal-700" />
      </div>

      {/* ── Order status summary row ────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Completed',  val: stats?.completedOrders,  icon: CheckCircleIcon, cls: 'text-green-600 bg-green-50 border-green-200' },
          { label: 'Processing', val: stats?.processingOrders, icon: ArrowPathIcon,   cls: 'text-blue-600 bg-blue-50 border-blue-200' },
          { label: 'Pending',    val: stats?.pendingOrders,    icon: ClockIcon,       cls: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
          { label: 'Cancelled',  val: stats?.cancelledOrders,  icon: XCircleIcon,     cls: 'text-red-600 bg-red-50 border-red-200' },
        ].map(({ label, val, icon: Icon, cls }) => (
          <div key={label} className={`rounded-xl border p-4 flex items-center gap-3 ${cls}`}>
            <Icon className="h-6 w-6 flex-shrink-0" />
            <div>
              <p className="text-2xl font-extrabold">{loading ? '…' : fmt(val)}</p>
              <p className="text-xs font-semibold">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Row 1 ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Revenue (7 days) */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-gray-800 mb-4">Revenue – Last 7 Days</h3>
          {loading ? <div className="h-60 bg-gray-100 animate-pulse rounded-xl" /> : (
            <div className="h-60">
              <Line data={revenueChartData} options={chartOpts('Revenue')} />
            </div>
          )}
        </div>

        {/* Orders (7 days) */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-gray-800 mb-4">Orders – Last 7 Days</h3>
          {loading ? <div className="h-60 bg-gray-100 animate-pulse rounded-xl" /> : (
            <div className="h-60">
              <Line data={ordersChartData} options={chartOpts('Orders')} />
            </div>
          )}
        </div>
      </div>

      {/* ── Charts Row 2 ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Order Status Pie */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-gray-800 mb-4">Order Status Breakdown</h3>
          {loading ? <div className="h-60 bg-gray-100 animate-pulse rounded-xl" /> : (
            <div className="h-60 flex items-center justify-center">
              <Pie data={orderStatusData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
            </div>
          )}
        </div>

        {/* Top Tests Bar */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-gray-800 mb-4">Top Performing Tests</h3>
          {loading ? <div className="h-60 bg-gray-100 animate-pulse rounded-xl" /> : (
            charts?.topTests?.labels?.length ? (
              <div className="h-60">
                <Bar data={topTestsChartData} options={{ ...chartOpts('Tests'), plugins: { legend: { display: false } } }} />
              </div>
            ) : (
              <div className="h-60 flex flex-col items-center justify-center text-gray-400 gap-2">
                <BeakerIcon className="h-12 w-12 text-gray-200" />
                <p className="text-sm font-medium">No test order data yet</p>
              </div>
            )
          )}
        </div>
      </div>

      {/* ── Recent Orders Table ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-800">Recent Orders</h3>
          <button
            onClick={() => navigate('/admin/orders')}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
          >
            View all →
          </button>
        </div>
        {loading ? (
          <div className="space-y-3 p-6">
            {[1,2,3,4,5].map(i => <div key={i} className="h-10 bg-gray-100 animate-pulse rounded-lg" />)}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <ShoppingCartIcon className="h-12 w-12 mx-auto mb-3 text-gray-200" />
            <p className="font-medium">No orders yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                  <th className="px-6 py-3 text-left">Order ID</th>
                  <th className="px-6 py-3 text-left">Customer</th>
                  <th className="px-6 py-3 text-left">Amount</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-mono text-xs text-gray-600">
                      #{order.orderId || String(order.id).slice(-6).toUpperCase()}
                    </td>
                    <td className="px-6 py-3 font-medium text-gray-800">{order.user}</td>
                    <td className="px-6 py-3 font-bold text-gray-900">₹{fmt(order.amount)}</td>
                    <td className="px-6 py-3">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold capitalize ${statusColor[order.status] || 'bg-gray-100 text-gray-600'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-500 text-xs">
                      {order.date ? new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Quick Actions ───────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-bold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Add Test',       icon: BeakerIcon,        color: 'bg-blue-50 hover:bg-blue-100 text-blue-600',   path: '/admin/tests' },
            { label: 'Add Doctor',     icon: UserIcon,           color: 'bg-green-50 hover:bg-green-100 text-green-600', path: '/admin/doctors' },
            { label: 'Create Package', icon: CubeIcon,           color: 'bg-purple-50 hover:bg-purple-100 text-purple-600', path: '/admin/packages' },
            { label: 'View Reports',   icon: DocumentTextIcon,   color: 'bg-orange-50 hover:bg-orange-100 text-orange-600', path: '/admin/reports' },
          ].map(({ label, icon: Icon, color, path }) => (
            <button
              key={label}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl font-semibold text-sm transition-colors ${color}`}
            >
              <Icon className="h-8 w-8" />
              {label}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;