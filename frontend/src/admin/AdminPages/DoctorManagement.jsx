// src/pages/admin/DoctorManagement.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import {
  UserIcon,
  UserPlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  StarIcon,
  CurrencyRupeeIcon,
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
  PhotoIcon,
  CloudArrowUpIcon,
  XMarkIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import {
  StarIcon as StarIconSolid
} from '@heroicons/react/24/solid';
import api from '../../services/api';
import DoctorFormModal from '../common/DoctorFormModal';
import ConfirmModal from '../common/ConfirmModal';
import DoctorDetailsModal from '../common/DoctorDetailsModal';
import Pagination from '../common/Pagination';
import StatCard from '../common/StatCard';
import { AppUrl } from '../../lib/AppUrl';

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [states, setStates] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showDoctorDetails, setShowDoctorDetails] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDoctors, setTotalDoctors] = useState(0);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [popularFilter, setPopularFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  
  // Sorting
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Fetch doctors and states on component mount
  useEffect(() => {
    fetchDoctors();
    fetchStates();
  }, []);

  // Fetch doctors when pagination or sorting changes
  useEffect(() => {
    if (currentPage || sortField || sortOrder) {
      fetchDoctors();
    }
  }, [currentPage, sortField, sortOrder]);

  // Filter doctors when search or filters change
  useEffect(() => {
    filterDoctors();
  }, [searchTerm, specializationFilter, availabilityFilter, popularFilter, stateFilter, doctors]);

  // ==================== API FUNCTIONS ====================

  /**
   * Fetch all doctors from the API with pagination and sorting
   */
  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/doctors', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          sortBy: sortField,
          order: sortOrder
        }
      });
      
      if (response.data.success) {
        setDoctors(response.data.doctors || []);
        setFilteredDoctors(response.data.doctors || []);
        setTotalDoctors(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } else {
        toast.error('Failed to fetch doctors');
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      toast.error(error.response?.data?.message || 'Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch all states for the state filter dropdown
   */
  const fetchStates = async () => {
    try {
      const response = await api.get('/admin/states');
      if (response.data.success) {
        setStates(response.data.states || []);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      toast.error('Failed to load states');
    }
  };

  /**
   * Fetch detailed information for a specific doctor
   */
  const fetchDoctorDetails = async (doctorId) => {
    try {
      const response = await api.get(`/admin/doctors/${doctorId}`);
      if (response.data.success) {
        setSelectedDoctor(response.data.doctor);
        setShowDoctorDetails(true);
      }
    } catch (error) {
      console.error('Error fetching doctor details:', error);
      toast.error('Failed to fetch doctor details');
    }
  };

  /**
   * Add a new doctor to the system
   */
  const handleAddDoctor = async (formData, imageFile) => {
    try {
      const formDataToSend = new FormData();
      
      // Append form data
      Object.keys(formData).forEach(key => {
        if (key === 'languages' || key === 'cities') {
          formDataToSend.append(key, JSON.stringify(formData[key]));
        } else if (formData[key] !== undefined) {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      // Append image file if exists
      if (imageFile) {
        formDataToSend.append('doctorImage', imageFile);
      }
      
      const response = await api.post('/admin/doctors', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        toast.success('Doctor added successfully');
        setShowAddModal(false);
        fetchDoctors();
        return true;
      }
    } catch (error) {
      console.error('Error adding doctor:', error);
      toast.error(error.response?.data?.message || 'Failed to add doctor');
      throw error;
    }
  };

  /**
   * Update an existing doctor's information
   */
  const handleUpdateDoctor = async (doctorId, formData, imageFile) => {
    try {
      const formDataToSend = new FormData();
      
      // Append form data
      Object.keys(formData).forEach(key => {
        if (key === 'languages' || key === 'cities') {
          formDataToSend.append(key, JSON.stringify(formData[key]));
        } else if (formData[key] !== undefined) {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      // Append image file if exists
      if (imageFile) {
        formDataToSend.append('doctorImage', imageFile);
      }
      
      const response = await api.put(`/admin/doctors/${doctorId}`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        toast.success('Doctor updated successfully');
        setShowEditModal(false);
        fetchDoctors();
        if (showDoctorDetails) {
          fetchDoctorDetails(doctorId);
        }
        return true;
      }
    } catch (error) {
      console.error('Error updating doctor:', error);
      toast.error(error.response?.data?.message || 'Failed to update doctor');
      throw error;
    }
  };

  /**
   * Delete a doctor from the system
   */
  const handleDeleteDoctor = async () => {
    try {
      const response = await api.delete(`/admin/doctors/${doctorToDelete._id}`);
      if (response.data.success) {
        toast.success('Doctor deleted successfully');
        setShowDeleteModal(false);
        setDoctorToDelete(null);
        fetchDoctors();
      }
    } catch (error) {
      console.error('Error deleting doctor:', error);
      toast.error(error.response?.data?.message || 'Failed to delete doctor');
    }
  };

  // ==================== UTILITY FUNCTIONS ====================

  /**
   * Filter doctors based on search term and filters
   */
  const filterDoctors = () => {
    let filtered = [...doctors];
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(doctor =>
        doctor.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.languages?.some(lang => 
          lang.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
    
    // Specialization filter
    if (specializationFilter !== 'all') {
      filtered = filtered.filter(doctor => 
        doctor.specialization === specializationFilter
      );
    }
    
    // Availability filter
    if (availabilityFilter !== 'all') {
      filtered = filtered.filter(doctor => 
        availabilityFilter === 'available' ? doctor.isAvailable : !doctor.isAvailable
      );
    }
    
    // Popular filter
    if (popularFilter !== 'all') {
      filtered = filtered.filter(doctor => 
        popularFilter === 'popular' ? doctor.isPopular : !doctor.isPopular
      );
    }
    
    // State filter
    if (stateFilter !== 'all') {
      filtered = filtered.filter(doctor => 
        doctor.state?._id === stateFilter || doctor.state === stateFilter
      );
    }
    
    setFilteredDoctors(filtered);
  };

  /**
   * Handle sorting of doctors table
   */
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  /**
   * Open edit modal with doctor data
   */
  const handleEditClick = (doctor) => {
    setSelectedDoctor(doctor);
    setShowEditModal(true);
  };

  /**
   * Open add doctor modal
   */
  const handleAddClick = () => {
    setSelectedDoctor(null);
    setShowAddModal(true);
  };

  /**
   * Open delete confirmation modal
   */
  const handleDeleteClick = (doctor) => {
    setDoctorToDelete(doctor);
    setShowDeleteModal(true);
  };

  /**
   * Get unique specializations from doctors list
   */
  const getSpecializations = () => {
    const specializations = new Set(doctors.map(d => d.specialization).filter(Boolean));
    return Array.from(specializations);
  };

  /**
   * Format currency for display
   */
  const formatCurrency = (amount) => {
    if (!amount) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  /**
   * Get status color based on availability
   */
  const getStatusColor = (isAvailable) => {
    return isAvailable 
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
  };

  /**
   * Get popular badge color
   */
  const getPopularColor = (isPopular) => {
    return isPopular 
      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' 
      : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  };

  /**
   * Render star rating
   */
  const renderStars = (rating) => {
    if (!rating) rating = 0;
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<StarIconSolid key={i} className="h-4 w-4 text-yellow-500" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<StarIcon key={i} className="h-4 w-4 text-yellow-500" />);
      } else {
        stars.push(<StarIcon key={i} className="h-4 w-4 text-gray-300" />);
      }
    }
    
    return stars;
  };

  // ==================== COMPUTED VALUES ====================

  const statCards = useMemo(() => [
    {
      title: 'Total Doctors',
      value: totalDoctors,
      icon: UserIcon,
      color: 'bg-blue-500',
      description: 'All registered doctors'
    },
    {
      title: 'Available Doctors',
      value: doctors.filter(d => d.isAvailable).length,
      icon: CheckCircleIcon,
      color: 'bg-green-500',
      description: 'Currently available'
    },
    {
      title: 'Popular Doctors',
      value: doctors.filter(d => d.isPopular).length,
      icon: StarIconSolid,
      color: 'bg-yellow-500',
      description: 'Marked as popular'
    },
    {
      title: 'Avg. Consultation Fee',
      value: doctors.length > 0 
        ? formatCurrency(doctors.reduce((sum, doc) => sum + (doc.consultationFee || 0), 0) / doctors.length)
        : '₹0',
      icon: CurrencyRupeeIcon,
      color: 'bg-purple-500',
      description: 'Average fee across all doctors'
    }
  ], [doctors, totalDoctors]);

  const specializations = useMemo(() => getSpecializations(), [doctors]);

  // ==================== RENDER FUNCTIONS ====================

  const renderTableRow = (doctor) => (
    <tr 
      key={doctor._id} 
      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150"
    >
      <td className="px-6 py-4">
        <div className="flex items-center">
          <div className="h-12 w-12 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
            {doctor.image ? (
              <img 
                src={`${AppUrl}${doctor.image}`} 
                alt={doctor.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.parentElement.innerHTML = `
                    <div class="h-full w-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <svg class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  `;
                }}
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                <UserIcon className="h-6 w-6 text-white" />
              </div>
            )}
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {doctor.name}
            </div>
            <div className="flex items-center mt-1">
              {renderStars(doctor.rating || 0)}
              <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                {doctor.rating?.toFixed(1) || '0.0'}
              </span>
            </div>
            {doctor.isPopular && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 mt-1">
                Popular
              </span>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900 dark:text-white">{doctor.specialization}</div>
        {doctor.languages && doctor.languages.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {doctor.languages.slice(0, 2).map((lang, idx) => (
              <span key={idx} className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 rounded">
                {lang}
              </span>
            ))}
            {doctor.languages.length > 2 && (
              <span className="text-xs text-gray-500">+{doctor.languages.length - 2}</span>
            )}
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900 dark:text-white">
          {doctor.experience} years
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Experience
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          {formatCurrency(doctor.consultationFee)}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Consultation
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(doctor.isAvailable)}`}>
          {doctor.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => fetchDoctorDetails(doctor._id)}
            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
            title="View Details"
          >
            <EyeIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleEditClick(doctor)}
            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
            title="Edit Doctor"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleDeleteClick(doctor)}
            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Delete Doctor"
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
          <UserIcon className="h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No doctors found</p>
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

  if (loading && !doctors.length) {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Doctor Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage all doctors and their details</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button 
            onClick={handleAddClick}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center space-x-2 transition-colors"
          >
            <UserPlusIcon className="h-5 w-5" />
            <span>Add Doctor</span>
          </button>
          <button 
            onClick={fetchDoctors}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search doctors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Specialization Filter */}
          <select
            value={specializationFilter}
            onChange={(e) => setSpecializationFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Specializations</option>
            {specializations.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>

          {/* Availability Filter */}
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Availability</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>

          {/* Popular Filter */}
          <select
            value={popularFilter}
            onChange={(e) => setPopularFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Doctors</option>
            <option value="popular">Popular Only</option>
            <option value="not-popular">Not Popular</option>
          </select>

          {/* State Filter */}
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All States</option>
            {states.map(state => (
              <option key={state._id} value={state._id}>{state.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Doctors Table */}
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
                    <span>Doctor</span>
                    {sortField === 'name' && (
                      sortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Specialization
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('experience')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Experience</span>
                    {sortField === 'experience' && (
                      sortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('consultationFee')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Fee</span>
                    {sortField === 'consultationFee' && (
                      sortOrder === 'asc' ? 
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
              ) : filteredDoctors.length === 0 ? (
                renderEmptyState()
              ) : (
                filteredDoctors.map(renderTableRow)
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalDoctors}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {/* Add Doctor Modal */}
      <DoctorFormModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddDoctor}
        states={states}
        mode="add"
      />

      {/* Edit Doctor Modal */}
      <DoctorFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={(formData, imageFile) => handleUpdateDoctor(selectedDoctor._id, formData, imageFile)}
        doctor={selectedDoctor}
        states={states}
        mode="edit"
      />

      {/* Doctor Details Modal */}
      {selectedDoctor && (
        <DoctorDetailsModal
          isOpen={showDoctorDetails}
          onClose={() => setShowDoctorDetails(false)}
          doctor={selectedDoctor}
          formatCurrency={formatCurrency}
          renderStars={renderStars}
          getStatusColor={getStatusColor}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDoctorToDelete(null);
        }}
        onConfirm={handleDeleteDoctor}
        title="Delete Doctor"
        message={`Are you sure you want to delete Dr. ${doctorToDelete?.name}? This action cannot be undone.`}
        confirmText="Delete Doctor"
        confirmColor="red"
        icon={ExclamationTriangleIcon}
      />
    </div>
  );
};

export default DoctorManagement;