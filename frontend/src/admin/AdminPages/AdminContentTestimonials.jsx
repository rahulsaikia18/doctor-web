// src/pages/admin/AdminContentTestimonials.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import {
  ChatBubbleLeftRightIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import {
  ChatBubbleLeftRightIcon as ChatBubbleLeftRightIconSolid,
  StarIcon as StarIconSolid
} from '@heroicons/react/24/solid';
import api from '../../services/api';
import StatCard from '../common/StatCard';
import TestimonialFormModal from '../common/TestimonialFormModal';
import ConfirmModal from '../common/ConfirmModal';

const AdminContentTestimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [filteredTestimonials, setFilteredTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTestimonial, setSelectedTestimonial] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [testimonialToDelete, setTestimonialToDelete] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTestimonials, setTotalTestimonials] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  
  // Sorting
  const [sortField, setSortField] = useState('createdAt');
  const [SortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchTestimonials();
  }, [currentPage, sortField, SortOrder]);

  useEffect(() => {
    filterTestimonials();
  }, [searchTerm, ratingFilter, statusFilter, testimonials]);

  // ==================== API FUNCTIONS ====================

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      // Note: You'll need to create this endpoint in your backend
      const response = await api.get('/admin/testimonials', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          sortBy: sortField,
          order: SortOrder
        }
      });
      
      if (response.data.success) {
        setTestimonials(response.data.testimonials || []);
        setFilteredTestimonials(response.data.testimonials || []);
        setTotalTestimonials(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } else {
        toast.error('Failed to fetch testimonials');
      }
    } catch (error) {
      console.error('Error fetching testimonials:', error);
      toast.error(error.response?.data?.message || 'Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTestimonial = async (formData, imageFile) => {
    try {
      const formDataToSend = new FormData();
      
      // Append form data
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });
      
      // Append image file if exists
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }
      
      // Note: You'll need to create this endpoint in your backend
      const response = await api.post('/admin/testimonials', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        toast.success('Testimonial added successfully');
        setShowAddModal(false);
        fetchTestimonials();
        return true;
      }
    } catch (error) {
      console.error('Error adding testimonial:', error);
      toast.error(error.response?.data?.message || 'Failed to add testimonial');
      throw error;
    }
  };

  const handleUpdateTestimonial = async (testimonialId, formData, imageFile) => {
    try {
      const formDataToSend = new FormData();
      
      // Append form data
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });
      
      // Append image file if exists
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }
      
      // Note: You'll need to create this endpoint in your backend
      const response = await api.put(`/admin/testimonials/${testimonialId}`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        toast.success('Testimonial updated successfully');
        setShowEditModal(false);
        fetchTestimonials();
        return true;
      }
    } catch (error) {
      console.error('Error updating testimonial:', error);
      toast.error(error.response?.data?.message || 'Failed to update testimonial');
      throw error;
    }
  };

  const handleDeleteTestimonial = async () => {
    try {
      // Note: You'll need to create this endpoint in your backend
      const response = await api.delete(`/admin/testimonials/${testimonialToDelete._id}`);
      
      if (response.data.success) {
        toast.success('Testimonial deleted successfully');
        setShowDeleteModal(false);
        setTestimonialToDelete(null);
        fetchTestimonials();
      }
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      toast.error('Failed to delete testimonial');
    }
  };

  const handleToggleStatus = async (testimonialId) => {
    try {
      const testimonial = testimonials.find(t => t._id === testimonialId);
      if (!testimonial) return;
      
      // Note: You'll need to create this endpoint in your backend
      const response = await api.patch(`/admin/testimonials/${testimonialId}/status`, {
        isActive: !testimonial.isActive
      });
      
      if (response.data.success) {
        toast.success(`Testimonial ${!testimonial.isActive ? 'activated' : 'deactivated'}`);
        fetchTestimonials();
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('Failed to update status');
    }
  };

  // ==================== UTILITY FUNCTIONS ====================

  const filterTestimonials = () => {
    let filtered = [...testimonials];
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(testimonial =>
        testimonial.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        testimonial.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        testimonial.designation?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Rating filter
    if (ratingFilter !== 'all') {
      filtered = filtered.filter(testimonial => 
        testimonial.rating === parseInt(ratingFilter)
      );
    }
    
    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(testimonial => 
        statusFilter === 'active' ? testimonial.isActive : !testimonial.isActive
      );
    }
    
    setFilteredTestimonials(filtered);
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

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      if (i < rating) {
        stars.push(<StarIconSolid key={i} className="h-4 w-4 text-yellow-500" />);
      } else {
        stars.push(<StarIcon key={i} className="h-4 w-4 text-gray-300" />);
      }
    }
    return stars;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusColor = (isActive) => {
    return isActive 
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
  };

  // ==================== COMPUTED VALUES ====================

  const statCards = useMemo(() => [
    {
      title: 'Total Testimonials',
      value: totalTestimonials,
      icon: ChatBubbleLeftRightIconSolid,
      color: 'bg-blue-500',
      description: 'All testimonials'
    },
    {
      title: 'Active Testimonials',
      value: testimonials.filter(t => t.isActive).length,
      icon: CheckCircleIcon,
      color: 'bg-green-500',
      description: 'Currently active'
    },
    {
      title: 'Avg. Rating',
      value: testimonials.length > 0 
        ? (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1)
        : '0.0',
      icon: StarIconSolid,
      color: 'bg-yellow-500',
      description: 'Average rating'
    },
    {
      title: '5-Star Ratings',
      value: testimonials.filter(t => t.rating === 5).length,
      icon: StarIcon,
      color: 'bg-purple-500',
      description: 'Perfect ratings'
    }
  ], [testimonials, totalTestimonials]);

  const ratingOptions = [1, 2, 3, 4, 5];

  // ==================== RENDER FUNCTIONS ====================

  const renderTableRow = (testimonial) => (
    <tr key={testimonial._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center">
          {testimonial.image ? (
            <img
              src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${testimonial.image}`}
              alt={testimonial.name}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {testimonial.name.charAt(0)}
              </span>
            </div>
          )}
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {testimonial.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {testimonial.designation || 'Customer'}
            </div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900 dark:text-white line-clamp-2">
          {testimonial.comment}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          {renderStars(testimonial.rating)}
          <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
            {testimonial.rating}.0
          </span>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900 dark:text-white">
          {formatDate(testimonial.createdAt)}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(testimonial.isActive)}`}>
          {testimonial.isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleToggleStatus(testimonial._id)}
            className={`p-1 rounded ${
              testimonial.isActive 
                ? 'text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20'
                : 'text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20'
            } transition-colors`}
            title={testimonial.isActive ? 'Deactivate' : 'Activate'}
          >
            {testimonial.isActive ? <XCircleIcon className="h-5 w-5" /> : <CheckCircleIcon className="h-5 w-5" />}
          </button>
          <button
            onClick={() => {
              setSelectedTestimonial(testimonial);
              setShowEditModal(true);
            }}
            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
            title="Edit Testimonial"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => {
              setTestimonialToDelete(testimonial);
              setShowDeleteModal(true);
            }}
            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Delete Testimonial"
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
          <ChatBubbleLeftRightIcon className="h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No testimonials found</p>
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

  if (loading && !testimonials.length) {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Testimonials Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage customer testimonials and reviews</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center space-x-2 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            <span>Add Testimonial</span>
          </button>
          <button 
            onClick={fetchTestimonials}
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
              placeholder="Search testimonials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Rating Filter */}
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Ratings</option>
            {ratingOptions.map(rating => (
              <option key={rating} value={rating}>
                {rating} Star{rating !== 1 ? 's' : ''}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Testimonials Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('name')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Customer</span>
                    {sortField === 'name' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Testimonial
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('rating')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Rating</span>
                    {sortField === 'rating' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('createdAt')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Date Added</span>
                    {sortField === 'createdAt' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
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
              ) : filteredTestimonials.length === 0 ? (
                renderEmptyState()
              ) : (
                filteredTestimonials.map(renderTableRow)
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
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalTestimonials)}</span> of{' '}
                <span className="font-medium">{totalTestimonials}</span> testimonials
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

      {/* Add Testimonial Modal */}
      <TestimonialFormModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddTestimonial}
        mode="add"
      />

      {/* Edit Testimonial Modal */}
      <TestimonialFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={(formData, imageFile) => handleUpdateTestimonial(selectedTestimonial._id, formData, imageFile)}
        testimonial={selectedTestimonial}
        mode="edit"
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setTestimonialToDelete(null);
        }}
        onConfirm={handleDeleteTestimonial}
        title="Delete Testimonial"
        message={`Are you sure you want to delete the testimonial from ${testimonialToDelete?.name}?`}
        confirmText="Delete Testimonial"
        confirmColor="red"
        icon={ChatBubbleLeftRightIcon}
      />
    </div>
  );
};

export default AdminContentTestimonials;