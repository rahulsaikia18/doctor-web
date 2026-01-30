// src/components/admin/StateFormModal.jsx
import React, { useState, useEffect } from 'react';
import { XMarkIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const StateFormModal = ({ isOpen, onClose, onSubmit, state, mode = 'add' }) => {
  const [formData, setFormData] = useState({
    name: '',
    isActive: true,
    cities: []
  });
  
  const [cityInput, setCityInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (state && mode === 'edit') {
      setFormData({
        name: state.name || '',
        isActive: state.isActive ?? true,
        cities: state.cities || []
      });
    } else {
      resetForm();
    }
  }, [state, mode]);

  const resetForm = () => {
    setFormData({
      name: '',
      isActive: true,
      cities: []
    });
    setCityInput('');
  };

  const addCity = () => {
    const trimmedCity = cityInput.trim();
    if (trimmedCity && !formData.cities.some(c => c.name === trimmedCity)) {
      setFormData({
        ...formData,
        cities: [...formData.cities, { name: trimmedCity, isActive: true }]
      });
      setCityInput('');
    }
  };

  const removeCity = (cityName) => {
    setFormData({
      ...formData,
      cities: formData.cities.filter(c => c.name !== cityName)
    });
  };

  const toggleCityStatus = (cityName) => {
    setFormData({
      ...formData,
      cities: formData.cities.map(city => 
        city.name === cityName 
          ? { ...city, isActive: !city.isActive }
          : city
      )
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      alert('State name is required');
      return;
    }
    if (formData.cities.length === 0) {
      alert('Please add at least one city');
      return;
    }

    try {
      setLoading(true);
      const dataToSubmit = {
        ...formData,
        cities: formData.cities.map(city => city.name)
      };
      await onSubmit(dataToSubmit);
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {mode === 'add' ? 'Add New State' : 'Edit State'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              disabled={loading}
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* State Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                State Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter state name"
                disabled={loading}
              />
            </div>

            {/* Cities Management */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cities *
              </label>
              
              {/* Add City Input */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCity())}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Add city (press Enter)"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={addCity}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
                  disabled={loading}
                >
                  <PlusIcon className="h-5 w-5" />
                  <span>Add</span>
                </button>
              </div>

              {/* Cities List */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {formData.cities.length === 0 ? (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    No cities added yet
                  </div>
                ) : (
                  formData.cities.map((city, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <button
                          type="button"
                          onClick={() => toggleCityStatus(city.name)}
                          className={`w-8 h-5 flex items-center rounded-full p-1 ${
                            city.isActive 
                              ? 'bg-green-500 justify-end' 
                              : 'bg-gray-300 dark:bg-gray-600 justify-start'
                          }`}
                          disabled={loading}
                        >
                          <div className="w-3 h-3 bg-white rounded-full"></div>
                        </button>
                        <span className={`text-sm font-medium ${
                          city.isActive 
                            ? 'text-gray-900 dark:text-white' 
                            : 'text-gray-500 dark:text-gray-400'
                        }`}>
                          {city.name}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          city.isActive 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                        }`}>
                          {city.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCity(city.name)}
                        className="text-red-500 hover:text-red-700 disabled:opacity-50"
                        disabled={loading}
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                disabled={loading}
              />
              <label htmlFor="isActive" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Active State
              </label>
            </div>

            <div className="pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 flex items-center space-x-2"
                disabled={loading}
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                )}
                <span>{mode === 'add' ? 'Add State' : 'Update State'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StateFormModal;