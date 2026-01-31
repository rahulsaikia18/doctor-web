// src/pages/admin/TimeManagement.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import {
  ClockIcon,
  PlusIcon,
  CalendarIcon,
  PencilIcon,
  TrashIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import {
  ClockIcon as ClockIconSolid
} from '@heroicons/react/24/solid';
import api from '../../services/api';
import StatCard from '..//common/StatCard';
import TimeSlotFormModal from '../common/TimeSlotFormModal';
import ConfirmModal from '../common/ConfirmModal';

const TimeManagement = () => {
  const [timeSlots, setTimeSlots] = useState([]);
  const [filteredTimeSlots, setFilteredTimeSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [timeSlotToDelete, setTimeSlotToDelete] = useState(null);
  
  // Filters
  const [searchDate, setSearchDate] = useState('');
  const [slotTypeFilter, setSlotTypeFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTimeSlots, setTotalTimeSlots] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  
  // Sorting
  const [sortField, setSortField] = useState('date');
  const [SortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    fetchTimeSlots();
  }, [currentPage, sortField, SortOrder]);

  useEffect(() => {
    filterTimeSlots();
  }, [searchDate, slotTypeFilter, availabilityFilter, timeSlots]);

  // ==================== API FUNCTIONS ====================

  const fetchTimeSlots = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/timeslots', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          date: searchDate || undefined,
          sortBy: sortField,
          order: SortOrder
        }
      });
      
      if (response.data.success) {
        setTimeSlots(response.data.timeSlots || []);
        setFilteredTimeSlots(response.data.timeSlots || []);
        setTotalTimeSlots(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } else {
        toast.error('Failed to fetch time slots');
      }
    } catch (error) {
      console.error('Error fetching time slots:', error);
      toast.error(error.response?.data?.message || 'Failed to load time slots');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTimeSlot = async (formData) => {
    try {
      const response = await api.post('/admin/timeslots', formData);
      if (response.data.success) {
        toast.success('Time slot added successfully');
        setShowAddModal(false);
        fetchTimeSlots();
        return true;
      }
    } catch (error) {
      console.error('Error adding time slot:', error);
      toast.error(error.response?.data?.message || 'Failed to add time slot');
      throw error;
    }
  };

  const handleUpdateTimeSlot = async (timeSlotId, formData) => {
    try {
      const response = await api.put(`/admin/timeslots/${timeSlotId}`, formData);
      if (response.data.success) {
        toast.success('Time slot updated successfully');
        setShowEditModal(false);
        fetchTimeSlots();
        return true;
      }
    } catch (error) {
      console.error('Error updating time slot:', error);
      toast.error(error.response?.data?.message || 'Failed to update time slot');
      throw error;
    }
  };

  const handleDeleteTimeSlot = async () => {
    try {
      const response = await api.delete(`/admin/timeslots/${timeSlotToDelete._id}`);
      if (response.data.success) {
        toast.success('Time slot deleted successfully');
        setShowDeleteModal(false);
        setTimeSlotToDelete(null);
        fetchTimeSlots();
      }
    } catch (error) {
      console.error('Error deleting time slot:', error);
      toast.error(error.response?.data?.message || 'Failed to delete time slot');
    }
  };

  // ==================== UTILITY FUNCTIONS ====================

  const filterTimeSlots = () => {
    let filtered = [...timeSlots];
    
    // Date filter
    if (searchDate) {
      const searchDateObj = new Date(searchDate);
      filtered = filtered.filter(slot => 
        new Date(slot.date).toDateString() === searchDateObj.toDateString()
      );
    }
    
    // Slot type filter
    if (slotTypeFilter !== 'all') {
      filtered = filtered.filter(slot => 
        slot.slotType === slotTypeFilter
      );
    }
    
    // Availability filter
    if (availabilityFilter !== 'all') {
      filtered = filtered.filter(slot => 
        availabilityFilter === 'available' ? slot.isAvailable : !slot.isAvailable
      );
    }
    
    setFilteredTimeSlots(filtered);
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

  const handleEditClick = (timeSlot) => {
    setSelectedTimeSlot(timeSlot);
    setShowEditModal(true);
  };

  const handleDeleteClick = (timeSlot) => {
    setTimeSlotToDelete(timeSlot);
    setShowDeleteModal(true);
  };

  const toggleAvailability = async (timeSlotId) => {
    try {
      const timeSlot = timeSlots.find(s => s._id === timeSlotId);
      if (!timeSlot) return;
      
      const response = await api.put(`/admin/timeslots/${timeSlotId}`, {
        isAvailable: !timeSlot.isAvailable
      });
      
      if (response.data.success) {
        toast.success('Time slot availability updated');
        fetchTimeSlots();
      }
    } catch (error) {
      console.error('Error toggling availability:', error);
      toast.error('Failed to update availability');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (time) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusColor = (isAvailable) => {
    return isAvailable 
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
  };

  const getSlotTypeColor = (slotType) => {
    const colors = {
      morning: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      afternoon: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      evening: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      night: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300'
    };
    return colors[slotType] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  };

  // ==================== COMPUTED VALUES ====================

  const slotTypeOptions = ['morning', 'afternoon', 'evening', 'night'];

  const statCards = useMemo(() => [
    {
      title: 'Total Time Slots',
      value: totalTimeSlots,
      icon: ClockIconSolid,
      color: 'bg-blue-500',
      description: 'All time slots'
    },
    {
      title: 'Available Slots',
      value: timeSlots.filter(s => s.isAvailable).length,
      icon: CheckCircleIcon,
      color: 'bg-green-500',
      description: 'Currently available'
    },
    {
      title: 'Booked Slots',
      value: timeSlots.reduce((total, slot) => total + (slot.bookings || 0), 0),
      icon: UsersIcon,
      color: 'bg-yellow-500',
      description: 'Total bookings'
    },
    {
      title: 'Avg. Bookings per Slot',
      value: timeSlots.length > 0 
        ? (timeSlots.reduce((total, slot) => total + (slot.bookings || 0), 0) / timeSlots.length).toFixed(1)
        : '0',
      icon: UsersIcon,
      color: 'bg-purple-500',
      description: 'Average bookings'
    }
  ], [timeSlots, totalTimeSlots]);

  // ==================== RENDER FUNCTIONS ====================

  const renderTableRow = (slot) => (
    <tr key={slot._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <td className="px-6 py-4">
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          {formatDate(slot.date)}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {slot.dayOfWeek || new Date(slot.date).toLocaleDateString('en-IN', { weekday: 'long' })}
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getSlotTypeColor(slot.slotType)}`}>
          {slot.slotType.charAt(0).toUpperCase() + slot.slotType.slice(1)}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900 dark:text-white">
          {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Duration: {slot.duration || '1h'}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-gray-900 dark:text-white">
          {slot.bookings || 0} / {slot.maxBookings || 10}
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full"
            style={{ 
              width: `${Math.min((slot.bookings || 0) / (slot.maxBookings || 10) * 100, 100)}%` 
            }}
          ></div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(slot.isAvailable)}`}>
          {slot.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => toggleAvailability(slot._id)}
            className={`p-1 rounded ${
              slot.isAvailable 
                ? 'text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20'
                : 'text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20'
            } transition-colors`}
            title={slot.isAvailable ? 'Make Unavailable' : 'Make Available'}
          >
            {slot.isAvailable ? <XCircleIcon className="h-5 w-5" /> : <CheckCircleIcon className="h-5 w-5" />}
          </button>
          <button
            onClick={() => handleEditClick(slot)}
            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
            title="Edit Time Slot"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleDeleteClick(slot)}
            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Delete Time Slot"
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
          <ClockIcon className="h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No time slots found</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Add time slots to get started
          </p>
        </div>
      </td>
    </tr>
  );

  // ==================== LOADING STATE ====================

  if (loading && !timeSlots.length) {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Time Slot Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage appointment time slots</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center space-x-2 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            <span>Add Time Slot</span>
          </button>
          <button 
            onClick={fetchTimeSlots}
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Date Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search by Date
            </label>
            <input
              type="date"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Slot Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Slot Type
            </label>
            <select
              value={slotTypeFilter}
              onChange={(e) => setSlotTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Types</option>
              {slotTypeOptions.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Availability Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Availability
            </label>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Slots</option>
              <option value="available">Available Only</option>
              <option value="unavailable">Unavailable Only</option>
            </select>
          </div>

          {/* Sort Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sort By
            </label>
            <select
              value={sortField}
              onChange={(e) => {
                setSortField(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="date">Date</option>
              <option value="startTime">Time</option>
              <option value="slotType">Slot Type</option>
              <option value="bookings">Bookings</option>
            </select>
          </div>
        </div>
      </div>

      {/* Time Slots Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('date')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Date</span>
                    {sortField === 'date' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('slotType')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Slot Type</span>
                    {sortField === 'slotType' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('startTime')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Time Range</span>
                    {sortField === 'startTime' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button 
                    onClick={() => handleSort('bookings')}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Bookings</span>
                    {sortField === 'bookings' && (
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
              ) : filteredTimeSlots.length === 0 ? (
                renderEmptyState()
              ) : (
                filteredTimeSlots.map(renderTableRow)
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
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalTimeSlots)}</span> of{' '}
                <span className="font-medium">{totalTimeSlots}</span> time slots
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

      {/* Add Time Slot Modal */}
      <TimeSlotFormModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddTimeSlot}
        mode="add"
      />

      {/* Edit Time Slot Modal */}
      <TimeSlotFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={(formData) => handleUpdateTimeSlot(selectedTimeSlot._id, formData)}
        timeSlot={selectedTimeSlot}
        mode="edit"
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setTimeSlotToDelete(null);
        }}
        onConfirm={handleDeleteTimeSlot}
        title="Delete Time Slot"
        message={`Are you sure you want to delete the ${selectedTimeSlot?.slotType} slot on ${selectedTimeSlot ? formatDate(selectedTimeSlot.date) : ''}?`}
        confirmText="Delete Time Slot"
        confirmColor="red"
        icon={ClockIcon}
      />
    </div>
  );
};

export default TimeManagement;