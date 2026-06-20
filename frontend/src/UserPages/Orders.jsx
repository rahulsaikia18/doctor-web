import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Calendar, 
  User, 
  MapPin, 
  CreditCard, 
  Truck, 
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  Search,
  Plus,
  FileText,
  Download,
  Eye,
  MoreVertical,
  Mail,
  Phone
} from 'lucide-react';

function Orders() {
  // Sample orders data - empty array for empty state
  // const [orders, setOrders] = useState([]);
  // Uncomment below to see orders with data
  
  const [orders, setOrders] = useState([
    {
      id: 'ORD-001',
      patientName: 'John Doe',
      date: '2024-01-15',
      amount: 2500,
      status: 'Delivered',
      paymentMode: 'Credit Card',
      address: '123 Main St, New York, NY 10001',
      tests: ['Blood Test', 'COVID-19 Test', 'Vitamin D'],
      email: 'john@example.com',
      phone: '+1 (555) 123-4567'
    },
    {
      id: 'ORD-002',
      patientName: 'Jane Smith',
      date: '2024-01-14',
      amount: 1800,
      status: 'Processing',
      paymentMode: 'PayPal',
      address: '456 Oak Ave, Los Angeles, CA 90001',
      tests: ['Thyroid Test', 'Liver Function'],
      email: 'jane@example.com',
      phone: '+1 (555) 987-6543'
    },
    {
      id: 'ORD-003',
      patientName: 'Robert Johnson',
      date: '2024-01-13',
      amount: 3200,
      status: 'Pending',
      paymentMode: 'Cash',
      address: '789 Pine Rd, Chicago, IL 60601',
      tests: ['Full Body Checkup', 'Diabetes Test'],
      email: 'robert@example.com',
      phone: '+1 (555) 456-7890'
    }
  ]);
  

  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter orders based on status and search
  const filteredOrders = orders.filter(order => {
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      'Delivered': { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      'Processing': { color: 'bg-blue-100 text-blue-800', icon: Clock },
      'Pending': { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'Cancelled': { color: 'bg-red-100 text-red-800', icon: XCircle }
    };

    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', icon: Clock };
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-Centre px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        <Icon size={14} className="mr-1" />
        {status}
      </span>
    );
  };

  // Payment method badge
  const PaymentBadge = ({ method }) => {
    return (
      <span className="inline-flex items-Centre px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
        <CreditCard size={14} className="mr-1" />
        {method}
      </span>
    );
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-Centre justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Orders</h1>
            <p className="text-gray-600 mt-2">View and manage all your orders</p>
          </div>
          <button className="flex items-Centre px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Plus size={20} className="mr-2" />
            Place New Order
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="mb-6 bg-white rounded-xl p-4 shadow border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Bar */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by Order ID, Patient Name, or Email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-Centre space-x-4">
            <div className="flex items-Centre">
              <Filter size={20} className="text-gray-500 mr-2" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-200">
          <div className="text-Centre py-12">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 flex items-Centre justify-Centre">
              <ShoppingBag size={48} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Orders Yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              You haven't placed any orders yet. Start by placing your first order to see it here.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-Centre">
              <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Place Your First Order
              </button>
              <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                Browse Tests
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
              <div className="flex items-Centre justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-2xl font-bold text-gray-800">{orders.length}</p>
                </div>
                <ShoppingBag size={24} className="text-blue-600" />
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
              <div className="flex items-Centre justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {orders.filter(o => o.status === 'Pending').length}
                  </p>
                </div>
                <Clock size={24} className="text-yellow-600" />
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
              <div className="flex items-Centre justify-between">
                <div>
                  <p className="text-sm text-gray-600">Processing</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {orders.filter(o => o.status === 'Processing').length}
                  </p>
                </div>
                <Truck size={24} className="text-blue-600" />
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow border border-gray-200">
              <div className="flex items-Centre justify-between">
                <div>
                  <p className="text-sm text-gray-600">Delivered</p>
                  <p className="text-2xl font-bold text-green-600">
                    {orders.filter(o => o.status === 'Delivered').length}
                  </p>
                </div>
                <CheckCircle size={24} className="text-green-600" />
              </div>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Patient Info
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{order.id}</p>
                          <div className="flex items-Centre text-sm text-gray-500 mt-1">
                            <Calendar size={14} className="mr-1" />
                            {new Date(order.date).toLocaleDateString('en-US', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </div>
                          <div className="mt-2">
                            <p className="text-sm font-medium text-gray-700">Tests:</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {order.tests.map((test, idx) => (
                                <span key={idx} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                                  {test}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="flex items-Centre">
                            <User size={14} className="mr-2 text-gray-400" />
                            <p className="font-medium text-gray-900">{order.patientName}</p>
                          </div>
                          <div className="flex items-Centre mt-2 text-sm text-gray-500">
                            <Mail size={14} className="mr-2" />
                            {order.email}
                          </div>
                          <div className="flex items-Centre mt-1 text-sm text-gray-500">
                            <Phone size={14} className="mr-2" />
                            {order.phone}
                          </div>
                          <div className="flex items-start mt-2 text-sm text-gray-500">
                            <MapPin size={14} className="mr-2 mt-0.5 flex-shrink-0" />
                            <span className="truncate max-w-xs">{order.address}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-bold text-lg text-gray-900">${order.amount.toLocaleString()}</p>
                          <div className="mt-2">
                            <PaymentBadge method={order.paymentMode} />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-Centre space-x-2">
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details">
                            <Eye size={18} />
                          </button>
                          <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Download Invoice">
                            <Download size={18} />
                          </button>
                          <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="More Options">
                            <MoreVertical size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-6 flex justify-between items-Centre">
            <p className="text-gray-600">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
            <div className="flex items-Centre space-x-4">
              <button className="flex items-Centre px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                <FileText size={18} className="mr-2" />
                Export Orders
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Orders;