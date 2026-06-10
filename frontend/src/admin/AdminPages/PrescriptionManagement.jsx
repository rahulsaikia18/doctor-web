// src/pages/admin/PrescriptionManagement.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import {
  DocumentTextIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  UserIcon,
  CalendarIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import {
  DocumentTextIcon as DocumentTextIconSolid
} from '@heroicons/react/24/solid';
import api from '../../services/api';
import StatCard from '../common/StatCard';
import PrescriptionDetailsModal from '../common/PrescriptionDetailsModal';
import ConfirmModal from '../common/ConfirmModal';

const PrescriptionManagement = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPrescriptions, setTotalPrescriptions] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  
  // Sorting
  const [sortField, setSortField] = useState('createdAt');
  const [SortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchPrescriptions();
  }, [currentPage, sortField, SortOrder]);

  useEffect(() => {
    filterPrescriptions();
  }, [searchTerm, statusFilter, dateFilter, prescriptions]);

  // ==================== API FUNCTIONS ====================

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/prescriptions', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          sortBy: sortField,
          order: SortOrder
        }
      });
      
      if (response.data.success) {
        setPrescriptions(response.data.prescriptions || []);
        setFilteredPrescriptions(response.data.prescriptions || []);
        setTotalPrescriptions(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } else {
        toast.error('Failed to fetch prescriptions');
      }
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      toast.error(error.response?.data?.message || 'Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (prescriptionId, status, notes = '') => {
    try {
      const response = await api.put(`/admin/prescriptions/${prescriptionId}`, {
        status,
        notes
      });
      
      if (response.data.success) {
        toast.success('Prescription status updated successfully');
        fetchPrescriptions();
        if (selectedPrescription && selectedPrescription._id === prescriptionId) {
          setSelectedPrescription(response.data.prescription);
        }
      }
    } catch (error) {
      console.error('Error updating prescription:', error);
      toast.error(error.response?.data?.message || 'Failed to update prescription');
    }
  };

  // ==================== UTILITY FUNCTIONS ====================

  const filterPrescriptions = () => {
    let filtered = [...prescriptions];
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(prescription =>
        prescription.user?.phoneNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prescription.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prescription.prescriptionId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(prescription => 
        prescription.status === statusFilter
      );
    }
    
    // Date filter
    if (dateFilter !== 'all') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      switch(dateFilter) {
        case 'today':
          filtered = filtered.filter(prescription => 
            new Date(prescription.createdAt) >= today
          );
          break;
        case 'week':
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          filtered = filtered.filter(prescription => 
            new Date(prescription.createdAt) >= weekAgo
          );
          break;
        case 'month':
          const monthAgo = new Date();
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          filtered = filtered.filter(prescription => 
            new Date(prescription.createdAt) >= monthAgo
          );
          break;
      }
    }
    
    setFilteredPrescriptions(filtered);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(SortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const handleViewPrescription = (prescription) => {
    setSelectedPrescription(prescription);
    setShowDetailsModal(true);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      new: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      reviewed: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      approved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  };

  const getStatusIcon = (status) => {
    const icons = {
      new: DocumentTextIcon,
      pending: ClockIcon,
      processing: ArrowPathIcon,
      reviewed: EyeIcon,
      approved: CheckCircleIcon,
      rejected: XCircleIcon
    };
    return icons[status] || DocumentTextIcon;
  };

  // ==================== COMPUTED VALUES ====================

  const statusOptions = [
    'new', 'pending', 'processing', 'reviewed', 'approved', 'rejected'
  ];

  const statCards = useMemo(() => [
    {
      title: 'Total Prescriptions',
      value: totalPrescriptions,
      icon: DocumentTextIconSolid,
      color: 'bg-blue-500',
      description: 'All prescriptions'
    },
    {
      title: 'Pending Review',
      value: prescriptions.filter(p => p.status === 'pending').length,
      icon: ClockIcon,
      color: 'bg-yellow-500',
      description: 'Awaiting review'
    },
    {
      title: 'Approved Today',
      value: prescriptions.filter(p => 
        p.status === 'approved' && 
        new Date(p.updatedAt).toDateString() === new Date().toDateString()
      ).length,
      icon: CheckCircleIcon,
      color: 'bg-green-500',
      description: 'Approved today'
    },
    {
      title: 'Avg. Processing Time',
      value: '24h',
      icon: ClockIcon,
      color: 'bg-purple-500',
      description: 'Average processing time'
    }
  ], [prescriptions, totalPrescriptions]);

  // ==================== RENDER FUNCTIONS ====================

  const renderTableRow = (prescription) => {
    const StatusIcon = getStatusIcon(prescription.status);
    
    return (
      <tr key={prescription._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
        <td className="px-6 py-4">
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            {prescription.prescriptionId || `PR${prescription._id.slice(-8)}`}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {formatDate(prescription.createdAt)}
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="text-sm text-gray-900 dark:text-white">
            {prescription.user?.fullName || prescription.name || 'N/A'}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {prescription.user?.phoneNumber || prescription.phoneNumber || 'No phone'}
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="text-sm text-gray-900 dark:text-white">
            {prescription.doctorName || 'Not specified'}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {prescription.specialization || 'General'}
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center space-x-2">
            <StatusIcon className="h-4 w-4" />
            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(prescription.status)}`}>
              {prescription.status.charAt(0).toUpperCase() + prescription.status.slice(1)}
            </span>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm text-gray-900 dark:text-white">
            {prescription.medications?.length || 0} medications
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleViewPrescription(prescription)}
              className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              title="View Details"
            >
              <EyeIcon className="h-5 w-5" />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  const renderEmptyState = () => (
    <tr>
      <td colSpan="6" className="px-6 py-8 text-center">
        <div className="flex flex-col items-center justify-center">
          <DocumentTextIcon className="h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No prescriptions found</p>
          {searchTerm && (
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
              Try a different search term
            </p>
          )}
        </div>
      </td>
    </tr>
  );

  // ==================== LOADING STATE ====================

  if (loading && !prescriptions.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // ==================== MAIN RENDER ====================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Prescription Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage and review all prescriptions</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button 
            onClick={fetchPrescriptions}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-2 transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search prescriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Status</option>
            {statusOptions.map(status => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          {/* Date Filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Prescriptions Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('createdAt')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Prescription ID & Date</span>
                    {sortField === 'createdAt' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Medications
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredPrescriptions.length === 0 ? (
                renderEmptyState()
              ) : (
                filteredPrescriptions.map(renderTableRow)
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-400">
                Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalPrescriptions)}</span> of{' '}
                <span className="font-medium">{totalPrescriptions}</span> prescriptions
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                <span className="px-3 py-1 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Prescription Details Modal */}
      <PrescriptionDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        prescription={selectedPrescription}
        onStatusUpdate={handleUpdateStatus}
        formatDate={formatDate}
        getStatusColor={getStatusColor}
      />
    </div>
  );
};

export default PrescriptionManagement;