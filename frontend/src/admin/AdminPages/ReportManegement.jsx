// src/pages/admin/ReportManagement.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import {
  DocumentArrowUpIcon,
  EyeIcon,
  DocumentMagnifyingGlassIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  CalendarIcon,
  UserIcon,
  CheckCircleIcon,
  ClockIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import {
  DocumentArrowUpIcon as DocumentArrowUpIconSolid
} from '@heroicons/react/24/solid';
import api from '../../services/api';
import StatCard from '../common/StatCard';
import ReportUploadModal from '../common/ReportUploadModal';
import ConfirmModal from '../common/ConfirmModal';
import { AppUrl } from '../../lib/AppUrl';

const ReportManagement = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportToDelete, setReportToDelete] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalReports, setTotalReports] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  
  // Sorting
  const [sortField, setSortField] = useState('uploadedAt');
  const [SortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchReports();
  }, [currentPage, sortField, SortOrder]);

  useEffect(() => {
    filterReports();
  }, [searchTerm, typeFilter, dateFilter, reports]);

  // ==================== API FUNCTIONS ====================

  const fetchReports = async () => {
    try {
      setLoading(true);
      // Since there's no direct report endpoint, we need to get reports from orders
      const response = await api.get('/admin/orders', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          status: 'completed' // Only completed orders have reports
        }
      });
      
      if (response.data.success) {
        // Extract reports from orders
        const allReports = [];
        response.data.orders.forEach(order => {
          if (order.reports && order.reports.length > 0) {
            order.reports.forEach(report => {
              allReports.push({
                ...report,
                orderId: order.orderId,
                patientName: order.user?.fullName,
                orderDate: order.createdAt
              });
            });
          }
        });
        
        setReports(allReports);
        setFilteredReports(allReports);
        setTotalReports(allReports.length);
        setTotalPages(Math.ceil(allReports.length / itemsPerPage));
      } else {
        toast.error('Failed to fetch reports');
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error(error.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadReport = async (formData, file) => {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('orderId', formData.orderId);
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      if (formData.phoneNumber) formDataToSend.append('phoneNumber', formData.phoneNumber);
      formDataToSend.append('report', file);
      
      const response = await api.post('/admin/reports/upload', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        toast.success('Report uploaded successfully');
        setShowUploadModal(false);
        fetchReports();
        return true;
      }
    } catch (error) {
      console.error('Error uploading report:', error);
      toast.error(error.response?.data?.message || 'Failed to upload report');
      throw error;
    }
  };

  const handleDownloadReport = async (reportUrl, fileName) => {
    try {
      const response = await api.get(reportUrl, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName || 'report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading report:', error);
      toast.error('Failed to download report');
    }
  };

  const handleDeleteReport = async () => {
    // Note: Backend doesn't have delete report endpoint yet
    toast.error('Delete functionality not implemented yet');
    setShowDeleteModal(false);
    setReportToDelete(null);
  };

  // ==================== UTILITY FUNCTIONS ====================

  const filterReports = () => {
    let filtered = [...reports];
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.orderId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.patientName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Type filter (based on file extension)
    if (typeFilter !== 'all') {
      filtered = filtered.filter(report => {
        const extension = report.fileUrl?.split('.').pop().toLowerCase();
        switch(typeFilter) {
          case 'pdf': return extension === 'pdf';
          case 'image': return ['jpg', 'jpeg', 'png', 'gif'].includes(extension);
          case 'document': return ['doc', 'docx', 'txt'].includes(extension);
          default: return true;
        }
      });
    }
    
    // Date filter
    if (dateFilter !== 'all') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      switch(dateFilter) {
        case 'today':
          filtered = filtered.filter(report => 
            new Date(report.uploadedAt) >= today
          );
          break;
        case 'week':
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          filtered = filtered.filter(report => 
            new Date(report.uploadedAt) >= weekAgo
          );
          break;
        case 'month':
          const monthAgo = new Date();
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          filtered = filtered.filter(report => 
            new Date(report.uploadedAt) >= monthAgo
          );
          break;
      }
    }
    
    setFilteredReports(filtered);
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

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getFileTypeIcon = (fileUrl) => {
    const extension = fileUrl?.split('.').pop().toLowerCase();
    if (extension === 'pdf') return '📄';
    if (['jpg', 'jpeg', 'png', 'gif'].includes(extension)) return '🖼️';
    if (['doc', 'docx'].includes(extension)) return '📝';
    if (extension === 'txt') return '📋';
    return '📎';
  };

  const getFileTypeColor = (fileUrl) => {
    const extension = fileUrl?.split('.').pop().toLowerCase();
    if (extension === 'pdf') return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    if (['jpg', 'jpeg', 'png', 'gif'].includes(extension)) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    if (['doc', 'docx', 'txt'].includes(extension)) return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  };

  // ==================== COMPUTED VALUES ====================

  const statCards = useMemo(() => [
    {
      title: 'Total Reports',
      value: totalReports,
      icon: DocumentArrowUpIconSolid,
      color: 'bg-blue-500',
      description: 'All uploaded reports'
    },
    {
      title: 'Reports Today',
      value: reports.filter(r => 
        new Date(r.uploadedAt).toDateString() === new Date().toDateString()
      ).length,
      icon: ClockIcon,
      color: 'bg-green-500',
      description: 'Uploaded today'
    },
    {
      title: 'PDF Reports',
      value: reports.filter(r => r.fileUrl?.endsWith('.pdf')).length,
      icon: DocumentMagnifyingGlassIcon,
      color: 'bg-red-500',
      description: 'PDF format'
    },
    {
      title: 'Image Reports',
      value: reports.filter(r => 
        r.fileUrl?.match(/\.(jpg|jpeg|png|gif)$/i)
      ).length,
      icon: DocumentArrowUpIcon,
      color: 'bg-purple-500',
      description: 'Image format'
    }
  ], [reports, totalReports]);

  // ==================== RENDER FUNCTIONS ====================

  const renderTableRow = (report) => (
    <tr key={report._id || report.fileUrl} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center">
          <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <span className="text-lg">{getFileTypeIcon(report.fileUrl)}</span>
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {report.title}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {report.description || 'No description'}
            </div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900 dark:text-white">
          {report.orderId}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Order
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900 dark:text-white">
          {report.patientName || 'N/A'}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Patient
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getFileTypeColor(report.fileUrl)}`}>
          {report.fileUrl?.split('.').pop().toUpperCase() || 'FILE'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900 dark:text-white">
          {formatDate(report.uploadedAt)}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Uploaded by {report.uploadedBy?.name || 'Admin'}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleDownloadReport(report.fileUrl, report.title)}
            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
            title="Download Report"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => window.open(`${AppUrl}${report.fileUrl}`, '_blank')}
            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
            title="View Report"
          >
            <EyeIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => {
              setReportToDelete(report);
              setShowDeleteModal(true);
            }}
            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Delete Report"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        </div>
      </td>
    </tr>
  );

  const renderEmptyState = () => (
    <tr>
      <td colSpan="6" className="px-6 py-8 text-center">
        <div className="flex flex-col items-center justify-center">
          <DocumentArrowUpIcon className="h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No reports found</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Upload reports to get started
          </p>
        </div>
      </td>
    </tr>
  );

  // ==================== LOADING STATE ====================

  if (loading && !reports.length) {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Report Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage and view all medical reports</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button 
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center space-x-2 transition-colors"
          >
            <DocumentArrowUpIcon className="h-5 w-5" />
            <span>Upload Report</span>
          </button>
          <button 
            onClick={fetchReports}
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
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* File Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All File Types</option>
            <option value="pdf">PDF Only</option>
            <option value="image">Images Only</option>
            <option value="document">Documents Only</option>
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

      {/* Reports Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('title')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Report Title</span>
                    {sortField === 'title' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  File Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('uploadedAt')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Upload Date</span>
                    {sortField === 'uploadedAt' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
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
              ) : filteredReports.length === 0 ? (
                renderEmptyState()
              ) : (
                filteredReports.map(renderTableRow)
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
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalReports)}</span> of{' '}
                <span className="font-medium">{totalReports}</span> reports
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

      {/* Report Upload Modal */}
      <ReportUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSubmit={handleUploadReport}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setReportToDelete(null);
        }}
        onConfirm={handleDeleteReport}
        title="Delete Report"
        message={`Are you sure you want to delete "${reportToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete Report"
        confirmColor="red"
        icon={DocumentArrowUpIcon}
      />
    </div>
  );
};

export default ReportManagement;