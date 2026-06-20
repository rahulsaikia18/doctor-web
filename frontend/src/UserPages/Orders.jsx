import React, { useState, useEffect } from 'react';
import {
  ClipboardList, Search, ChevronDown, ChevronUp, Package,
  FlaskConical, Stethoscope, Calendar, MapPin, CreditCard,
  CheckCircle, XCircle, Clock, Truck, AlertCircle,
  Loader2, ShoppingCart, ArrowRight, Download, Phone, User,
  IndianRupee, RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import userApi from '../services/userApi';
import toast from 'react-hot-toast';

/* ─── Helpers ─────────────────────────────────────────── */
const statusConfig = {
  pending:    { label: 'Pending',    icon: Clock,        color: 'text-amber-600',  bg: 'bg-amber-50  border-amber-200' },
  confirmed:  { label: 'Confirmed',  icon: CheckCircle,  color: 'text-blue-600',   bg: 'bg-blue-50   border-blue-200'  },
  processing: { label: 'Processing', icon: RefreshCw,    color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200'},
  completed:  { label: 'Completed',  icon: CheckCircle,  color: 'text-green-600',  bg: 'bg-green-50  border-green-200' },
  cancelled:  { label: 'Cancelled',  icon: XCircle,      color: 'text-red-600',    bg: 'bg-red-50    border-red-200'   },
  delivered:  { label: 'Delivered',  icon: Truck,        color: 'text-teal-600',   bg: 'bg-teal-50   border-teal-200'  },
};

const typeIcon = { test: FlaskConical, package: Package, doctor: Stethoscope };
const typeColor = {
  test:    'bg-blue-100 text-blue-700',
  package: 'bg-purple-100 text-purple-700',
  doctor:  'bg-green-100 text-green-700',
};

function StatusBadge({ status }) {
  const cfg = statusConfig[status?.toLowerCase()] || statusConfig.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.color} ${cfg.bg}`}>
      <Icon size={12} />
      {cfg.label}
    </span>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatPrice(amount) {
  if (!amount && amount !== 0) return '—';
  return '₹' + Number(amount).toLocaleString('en-IN');
}

/* ─── Order Card ─────────────────────────────────────── */
function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);

  const statusKey = order.status?.toLowerCase() || 'pending';
  const cfg = statusConfig[statusKey] || statusConfig.pending;
  const StatusIcon = cfg.icon;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Header row */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 cursor-pointer select-none"
        onClick={() => setExpanded(v => !v)}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
            <StatusIcon size={18} className={cfg.color} />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-gray-900 text-sm truncate">#{order.orderId || order._id?.slice(-8)}</p>
            <p className="text-gray-400 text-xs mt-0.5">{formatDate(order.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-gray-400">Total Amount</p>
            <p className="font-bold text-gray-900 text-sm">{formatPrice(order.finalAmount || order.totalAmount)}</p>
          </div>
          <StatusBadge status={order.status} />
          <button className="p-1.5 rounded-lg hover:bg-gray-100 transition text-gray-400">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Items preview (always visible) */}
      <div className="px-5 pb-4 border-t border-gray-50">
        <div className="flex flex-wrap gap-2 mt-3">
          {(order.items || []).slice(0, 3).map((item, i) => {
            const type = item.itemType || item.type || 'test';
            const Icon = typeIcon[type] || FlaskConical;
            return (
              <span key={i} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${typeColor[type] || typeColor.test}`}>
                <Icon size={11} />
                {item.name}
              </span>
            );
          })}
          {(order.items || []).length > 3 && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
              +{order.items.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50/50">
          <div className="p-5 space-y-5">
            {/* All items */}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Order Items</p>
              <div className="space-y-2">
                {(order.items || []).map((item, i) => {
                  const type = item.itemType || item.type || 'test';
                  const Icon = typeIcon[type] || FlaskConical;
                  return (
                    <div key={i} className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${typeColor[type] || typeColor.test}`}>
                          <Icon size={14} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{item.name}</p>
                          <p className="text-xs text-gray-400 capitalize">{type} · Qty: {item.quantity || 1}</p>
                        </div>
                      </div>
                      <p className="text-sm font-bold text-gray-900">{formatPrice(item.price)}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Price breakdown */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Price Breakdown</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.totalAmount)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>−{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between font-bold text-gray-900">
                  <span>Total Paid</span>
                  <span className="text-blue-600">{formatPrice(order.finalAmount || order.totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Schedule & Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {order.schedule && (
                <div className="bg-white rounded-xl border border-gray-100 p-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Schedule</p>
                  <div className="space-y-1.5">
                    {order.schedule.date && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Calendar size={13} className="text-blue-500 flex-shrink-0" />
                        <span>{formatDate(order.schedule.date)}</span>
                      </div>
                    )}
                    {order.schedule.timeSlot && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Clock size={13} className="text-blue-500 flex-shrink-0" />
                        <span className="capitalize">{order.schedule.timeSlot}</span>
                      </div>
                    )}
                    {order.schedule.type && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <MapPin size={13} className="text-blue-500 flex-shrink-0" />
                        <span className="capitalize">{order.schedule.type === 'home' ? 'Home Collection' : 'Lab Visit'}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {order.address?.addressLine1 && (
                <div className="bg-white rounded-xl border border-gray-100 p-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Collection Address</p>
                  <div className="flex items-start gap-2 text-sm text-gray-700">
                    <MapPin size={13} className="text-blue-500 mt-0.5 flex-shrink-0" />
                    <span>{order.address.addressLine1}</span>
                  </div>
                  {order.address.phoneNumber && (
                    <div className="flex items-center gap-2 text-sm text-gray-700 mt-1.5">
                      <Phone size={13} className="text-blue-500 flex-shrink-0" />
                      <span>{order.address.phoneNumber}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Customer info */}
            {order.customerInfo && (
              <div className="bg-white rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Customer Details</p>
                <div className="flex flex-wrap gap-4 text-sm text-gray-700">
                  {order.customerInfo.name && (
                    <div className="flex items-center gap-2">
                      <User size={13} className="text-blue-500" />
                      <span>{order.customerInfo.name}</span>
                    </div>
                  )}
                  {order.customerInfo.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={13} className="text-blue-500" />
                      <span>{order.customerInfo.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Payment info */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Payment</p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                  <CreditCard size={13} className="text-blue-500" />
                  <span className="capitalize">{order.payment?.method || 'Online'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <IndianRupee size={13} className="text-blue-500" />
                  <span className={`capitalize font-semibold ${order.payment?.status === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
                    {order.payment?.status || 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────── */
export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await userApi.getOrders();
        if (res.success) {
          setOrders(res.orders || []);
        } else {
          toast.error(res.message || 'Failed to load orders');
        }
      } catch {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filtered = orders.filter(o => {
    const matchStatus = statusFilter === 'all' || o.status?.toLowerCase() === statusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (o.orderId || '').toLowerCase().includes(q) ||
      (o.customerInfo?.name || '').toLowerCase().includes(q) ||
      (o.items || []).some(i => (i.name || '').toLowerCase().includes(q));
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            <ClipboardList size={24} className="text-blue-600" />
            Order History
          </h1>
          <p className="text-gray-500 text-sm mt-1">View and track all your diagnostic orders</p>
        </div>
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition shadow-md shadow-blue-500/25"
        >
          <ShoppingCart size={16} />
          Book New Test
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by order ID or test name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-white"
          />
        </div>

        {/* Status filter */}
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'confirmed', 'processing', 'completed', 'cancelled'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all border
                ${statusFilter === s
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`}
            >
              {s === 'all' ? 'All Orders' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Loader2 size={40} className="animate-spin mb-4 text-blue-500" />
          <p className="text-sm">Loading your orders…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          {orders.length === 0 ? (
            <>
              <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-5">
                <ClipboardList size={36} className="text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">No orders yet</h3>
              <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
                You haven't placed any orders. Book a diagnostic test to get started!
              </p>
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-500/25"
              >
                <ShoppingCart size={16} />
                Browse Tests
              </button>
            </>
          ) : (
            <>
              <AlertCircle size={40} className="text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-800 mb-1">No orders match your filter</h3>
              <p className="text-gray-400 text-sm">Try changing the status filter or search term.</p>
              <button
                onClick={() => { setSearch(''); setStatusFilter('all'); }}
                className="mt-4 text-blue-600 text-sm font-semibold hover:underline"
              >
                Clear filters
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{filtered.length} order{filtered.length !== 1 ? 's' : ''} found</p>
          {filtered.map(order => (
            <OrderCard key={order._id || order.orderId} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}