// src/pages/admin/StateAndCity.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import {
  MapIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  BuildingLibraryIcon,
  InformationCircleIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import {
  MapIcon as MapIconSolid
} from '@heroicons/react/24/solid';
import api from '../../services/api';
import ConfirmModal from '../common/ConfirmModal';
import StateFormModal from '../common/StateFormModal';
import StatCard from '../common/StatCard';

const StateAndCity = () => {
  const [states, setStates] = useState([]);
  const [filteredStates, setFilteredStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [stateToDelete, setStateToDelete] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStates, setTotalStates] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  
  // Sorting
  const [sortField, setSortField] = useState('name');
  const [SortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    fetchStates();
  }, [currentPage, sortField, SortOrder]);

  useEffect(() => {
    filterStates();
  }, [searchTerm, statusFilter, states]);

  // ==================== API FUNCTIONS ====================

  const fetchStates = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/states', {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          sortBy: sortField,
          order: SortOrder
        }
      });
      
      if (response.data.success) {
        setStates(response.data.states || []);
        setFilteredStates(response.data.states || []);
        setTotalStates(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } else {
        toast.error('Failed to fetch states');
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      toast.error(error.response?.data?.message || 'Failed to load states');
    } finally {
      setLoading(false);
    }
  };

  const handleAddState = async (formData) => {
    try {
      const response = await api.post('/admin/states', formData);
      if (response.data.success) {
        toast.success('State added successfully');
        setShowAddModal(false);
        fetchStates();
        return true;
      }
    } catch (error) {
      console.error('Error adding state:', error);
      toast.error(error.response?.data?.message || 'Failed to add state');
      throw error;
    }
  };

  const handleUpdateState = async (stateId, formData) => {
    try {
      const response = await api.put(`/admin/states/${stateId}`, formData);
      if (response.data.success) {
        toast.success('State updated successfully');
        setShowEditModal(false);
        fetchStates();
        return true;
      }
    } catch (error) {
      console.error('Error updating state:', error);
      toast.error(error.response?.data?.message || 'Failed to update state');
      throw error;
    }
  };

  const handleDeleteState = async () => {
    try {
      const response = await api.delete(`/admin/states/${stateToDelete._id}`);
      if (response.data.success) {
        toast.success('State deleted successfully');
        setShowDeleteModal(false);
        setStateToDelete(null);
        fetchStates();
      }
    } catch (error) {
      console.error('Error deleting state:', error);
      toast.error(error.response?.data?.message || 'Failed to delete state');
    }
  };

  // ==================== UTILITY FUNCTIONS ====================

  const filterStates = () => {
    let filtered = [...states];
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(state =>
        state.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        state.cities?.some(city => 
          city.name?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
    
    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(state => 
        statusFilter === 'active' ? state.isActive : !state.isActive
      );
    }
    
    setFilteredStates(filtered);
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

  const handleEditClick = (state) => {
    setSelectedState(state);
    setShowEditModal(true);
  };

  const handleDeleteClick = (state) => {
    setStateToDelete(state);
    setShowDeleteModal(true);
  };

  const toggleCityStatus = async (stateId, cityIndex) => {
    try {
      const state = states.find(s => s._id === stateId);
      if (!state) return;
      
      const updatedCities = [...state.cities];
      updatedCities[cityIndex].isActive = !updatedCities[cityIndex].isActive;
      
      const response = await api.put(`/admin/states/${stateId}`, {
        cities: updatedCities
      });
      
      if (response.data.success) {
        toast.success('City status updated successfully');
        fetchStates();
      }
    } catch (error) {
      console.error('Error updating city status:', error);
      toast.error('Failed to update city status');
    }
  };

  const getStatusColor = (isActive) => {
    return isActive 
      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
  };

  const getActiveCitiesCount = (state) => {
    return state.cities?.filter(city => city.isActive).length || 0;
  };

  // ==================== COMPUTED VALUES ====================

  const statCards = useMemo(() => [
    {
      title: 'Total States',
      value: totalStates,
      icon: MapIconSolid,
      color: 'bg-blue-500',
      description: 'All states'
    },
    {
      title: 'Active States',
      value: states.filter(s => s.isActive).length,
      icon: CheckCircleIcon,
      color: 'bg-green-500',
      description: 'Currently active'
    },
    {
      title: 'Total Cities',
      value: states.reduce((total, state) => total + (state.cities?.length || 0), 0),
      icon: BuildingLibraryIcon,
      color: 'bg-purple-500',
      description: 'All cities across states'
    },
    {
      title: 'Active Cities',
      value: states.reduce((total, state) => total + getActiveCitiesCount(state), 0),
      icon: MapIcon,
      color: 'bg-yellow-500',
      description: 'Currently active cities'
    }
  ], [states, totalStates]);

  // ==================== RENDER FUNCTIONS ====================

  const renderTableRow = (state) => (
    <tr key={state._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center">
          <div className={`p-3 ${state.isActive ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-gray-700'} rounded-lg`}>
            <MapIcon className="h-6 w-6 text-blue-600 dark:text-blue-300" />
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {state.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Added on {new Date(state.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex flex-wrap gap-1 max-w-xs">
          {state.cities?.slice(0, 4).map((city, index) => (
            <span 
              key={index} 
              className={`inline-flex items-center px-2 py-1 rounded text-xs ${city.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'}`}
            >
              {city.name}
            </span>
          ))}
          {state.cities?.length > 4 && (
            <span className="text-xs text-gray-500">
              +{state.cities.length - 4} more
            </span>
          )}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900 dark:text-white">
          {state.cities?.length || 0} cities
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {getActiveCitiesCount(state)} active
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(state.isActive)}`}>
          {state.isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEditClick(state)}
            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
            title="Edit State"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleDeleteClick(state)}
            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Delete State"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        </div>
      </td>
    </tr>
  );

  const renderEmptyState = () => (
    <tr>
      <td colSpan="5" className="px-6 py-8 text-center">
        <div className="flex flex-col items-center justify-center">
          <MapIcon className="h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No states found</p>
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

  if (loading && !states.length) {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">State & City Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage states and cities for service areas</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center space-x-2 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            <span>Add State</span>
          </button>
          <button 
            onClick={fetchStates}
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
              placeholder="Search states or cities..."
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
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          {/* Sort Options */}
          <select
            value={sortField}
            onChange={(e) => {
              setSortField(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="name">Sort by Name</option>
            <option value="createdAt">Sort by Date Added</option>
            <option value="citiesCount">Sort by City Count</option>
          </select>
        </div>
      </div>

      {/* States Table */}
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
                    <span>State</span>
                    {sortField === 'name' && (
                      SortOrder === 'asc' ? 
                      <ChevronUpIcon className="h-4 w-4" /> : 
                      <ChevronDownIcon className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Cities
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  City Count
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
                  <td colSpan="5" className="px-6 py-8 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredStates.length === 0 ? (
                renderEmptyState()
              ) : (
                filteredStates.map(renderTableRow)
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
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalStates)}</span> of{' '}
                <span className="font-medium">{totalStates}</span> states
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

      {/* Add State Modal */}
      <StateFormModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddState}
        mode="add"
      />

      {/* Edit State Modal */}
      <StateFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={(formData) => handleUpdateState(selectedState._id, formData)}
        state={selectedState}
        mode="edit"
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setStateToDelete(null);
        }}
        onConfirm={handleDeleteState}
        title="Delete State"
        message={`Are you sure you want to delete "${stateToDelete?.name}"? This will also remove all associated cities.`}
        confirmText="Delete State"
        confirmColor="red"
        icon={InformationCircleIcon}
      />
    </div>
  );
};

export default StateAndCity;