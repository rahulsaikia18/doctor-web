// src/components/admin/TimeSlotFormModal.jsx
import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const TimeSlotFormModal = ({ isOpen, onClose, onSubmit, timeSlot, mode = 'add' }) => {
  const [formData, setFormData] = useState({
    date: '',
    slotType: 'morning',
    startTime: '09:00',
    endTime: '10:00',
    maxBookings: 10,
    isAvailable: true,
    duration: '1 hour'
  });
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (timeSlot && mode === 'edit') {
      const formattedDate = timeSlot.date ? new Date(timeSlot.date).toISOString().split('T')[0] : '';
      setFormData({
        date: formattedDate,
        slotType: timeSlot.slotType || 'morning',
        startTime: timeSlot.startTime || '09:00',
        endTime: timeSlot.endTime || '10:00',
        maxBookings: timeSlot.maxBookings || 10,
        isAvailable: timeSlot.isAvailable ?? true,
        duration: timeSlot.duration || '1 hour'
      });
    } else {
      resetForm();
    }
  }, [timeSlot, mode]);

  const resetForm = () => {
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      date: today,
      slotType: 'morning',
      startTime: '09:00',
      endTime: '10:00',
      maxBookings: 10,
      isAvailable: true,
      duration: '1 hour'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.date) {
      alert('Date is required');
      return;
    }
    
    if (!formData.startTime || !formData.endTime) {
      alert('Start and end time are required');
      return;
    }
    
    if (formData.startTime >= formData.endTime) {
      alert('End time must be after start time');
      return;
    }
    
    if (formData.maxBookings < 1) {
      alert('Maximum bookings must be at least 1');
      return;
    }

    try {
      setLoading(true);
      const dataToSubmit = {
        ...formData,
        date: new Date(formData.date).toISOString()
      };
      await onSubmit(dataToSubmit);
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  const slotTypes = [
    { value: 'morning', label: 'Morning', description: '9 AM - 12 PM' },
    { value: 'afternoon', label: 'Afternoon', description: '12 PM - 4 PM' },
    { value: 'evening', label: 'Evening', description: '4 PM - 8 PM' },
    { value: 'night', label: 'Night', description: '8 PM - 11 PM' }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {mode === 'add' ? 'Add New Time Slot' : 'Edit Time Slot'}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  disabled={loading}
                />
              </div>

              {/* Slot Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Slot Type *
                </label>
                <select
                  value={formData.slotType}
                  onChange={(e) => setFormData({...formData, slotType: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  disabled={loading}
                >
                  {slotTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label} ({type.description})
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Start Time *
                </label>
                <input
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  disabled={loading}
                />
              </div>

              {/* End Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  End Time *
                </label>
                <input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  disabled={loading}
                />
              </div>

              {/* Max Bookings */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Maximum Bookings *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="50"
                  value={formData.maxBookings}
                  onChange={(e) => setFormData({...formData, maxBookings: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  disabled={loading}
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Slot Duration
                </label>
                <select
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  disabled={loading}
                >
                  <option value="30 minutes">30 minutes</option>
                  <option value="1 hour">1 hour</option>
                  <option value="1.5 hours">1.5 hours</option>
                  <option value="2 hours">2 hours</option>
                </select>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isAvailable"
                checked={formData.isAvailable}
                onChange={(e) => setFormData({...formData, isAvailable: e.target.checked})}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                disabled={loading}
              />
              <label htmlFor="isAvailable" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Available for Booking
              </label>
            </div>

            {/* Time Slot Preview */}
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h4 className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">Time Slot Preview</h4>
              <div className="text-sm text-blue-600 dark:text-blue-400">
                <p>Date: {new Date(formData.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p>Time: {formData.startTime} - {formData.endTime} ({formData.duration})</p>
                <p>Maximum Bookings: {formData.maxBookings} patients</p>
                <p>Status: {formData.isAvailable ? 'Available' : 'Unavailable'}</p>
              </div>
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
                <span>{mode === 'add' ? 'Add Time Slot' : 'Update Time Slot'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TimeSlotFormModal;