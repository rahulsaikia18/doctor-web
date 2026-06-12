// src/components/admin/DoctorFormModal.jsx
import React, { useState, useEffect } from 'react';
import { PhotoIcon, CloudArrowUpIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { AppUrl } from '../../lib/AppUrl';

const DoctorFormModal = ({ isOpen, onClose, onSubmit, doctor, states = [], mode = 'add' }) => {
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    experience: '',
    languages: [],
    consultationFee: '',
    isAvailable: true,
    isPopular: false,
    state: '',
    cities: [],
    rating: 0
  });
  
  const [languageInput, setLanguageInput] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Derive city list from the currently selected state
  const availableCities = React.useMemo(() => {
    if (!formData.state) return [];
    const found = states.find(s => s._id === formData.state);
    return found?.cities?.filter(c => c.isActive !== false) || [];
  }, [formData.state, states]);

  useEffect(() => {
    if (doctor && mode === 'edit') {
      setFormData({
        name: doctor.name || '',
        specialization: doctor.specialization || '',
        experience: doctor.experience || '',
        languages: doctor.languages || [],
        consultationFee: doctor.consultationFee || '',
        isAvailable: doctor.isAvailable ?? true,
        isPopular: doctor.isPopular ?? false,
        state: doctor.state?._id || doctor.state || '',
        cities: doctor.cities || [],
        rating: doctor.rating || 0
      });
      if (doctor.image) {
        setImagePreview(`${AppUrl}${doctor.image}`);
      }
    } else {
      resetForm();
    }
  }, [doctor, mode]);

  const resetForm = () => {
    setFormData({
      name: '',
      specialization: '',
      experience: '',
      languages: [],
      consultationFee: '',
      isAvailable: true,
      isPopular: false,
      state: '',
      cities: [],
      rating: 0
    });
    setLanguageInput('');
    setImagePreview(null);
    setImageFile(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size should be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addLanguage = () => {
    const trimmedLang = languageInput.trim();
    if (trimmedLang && !formData.languages.includes(trimmedLang)) {
      setFormData({
        ...formData,
        languages: [...formData.languages, trimmedLang]
      });
      setLanguageInput('');
    }
  };

  const removeLanguage = (language) => {
    setFormData({
      ...formData,
      languages: formData.languages.filter(l => l !== language)
    });
  };

  const addCity = () => {
    const trimmedCity = cityInput.trim();
    if (trimmedCity && !formData.cities.includes(trimmedCity)) {
      setFormData({
        ...formData,
        cities: [...formData.cities, trimmedCity]
      });
      setCityInput('');
    }
  };

  const removeCity = (city) => {
    setFormData({
      ...formData,
      cities: formData.cities.filter(c => c !== city)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      alert('Doctor name is required');
      return;
    }
    if (!formData.specialization.trim()) {
      alert('Specialization is required');
      return;
    }
    if (!formData.experience || formData.experience < 0) {
      alert('Valid experience is required');
      return;
    }
    if (!formData.consultationFee || formData.consultationFee < 0) {
      alert('Valid consultation fee is required');
      return;
    }
    if (formData.rating < 0 || formData.rating > 5) {
      alert('Rating must be between 0 and 5');
      return;
    }

    try {
      setLoading(true);
      await onSubmit(formData, imageFile);
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-lg bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {mode === 'add' ? 'Add New Doctor' : 'Edit Doctor'}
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
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Doctor Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter doctor name"
                  disabled={loading}
                />
              </div>

              {/* Specialization */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Specialization *
                </label>
                <input
                  type="text"
                  required
                  value={formData.specialization}
                  onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Cardiology, Neurology, etc."
                  disabled={loading}
                />
              </div>

              {/* Experience */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Experience (Years) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={formData.experience}
                  onChange={(e) => setFormData({...formData, experience: parseInt(e.target.value) || ''})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Years of experience"
                  disabled={loading}
                />
              </div>

              {/* Consultation Fee */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Consultation Fee (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="100"
                  value={formData.consultationFee}
                  onChange={(e) => setFormData({...formData, consultationFee: parseInt(e.target.value) || ''})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Fee in INR"
                  disabled={loading}
                />
              </div>

              {/* State */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  State
                </label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value, cities: []})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  disabled={loading}
                >
                  <option value="">Select State</option>
                  {states.map(state => (
                    <option key={state._id} value={state._id}>{state.name}</option>
                  ))}
                </select>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Rating (0-5)
                </label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={formData.rating}
                  onChange={(e) => setFormData({...formData, rating: parseFloat(e.target.value) || 0})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="0 to 5"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Languages */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Languages
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={languageInput}
                  onChange={(e) => setLanguageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Add language (press Enter)"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={addLanguage}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  disabled={loading}
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.languages.map((lang, index) => (
                  <span key={index} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                    {lang}
                    <button
                      type="button"
                      onClick={() => removeLanguage(lang)}
                      className="text-red-500 hover:text-red-700"
                      disabled={loading}
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Cities - Multi-checkbox from selected state */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cities {formData.state ? `(${availableCities.length} available)` : '— select a state first'}
              </label>
              {!formData.state ? (
                <p className="text-sm text-gray-400 italic">Please select a state above to see available cities.</p>
              ) : availableCities.length === 0 ? (
                <p className="text-sm text-amber-600">No cities found for this state. Add cities in State & Cities management.</p>
              ) : (
                <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto bg-gray-50">
                  <div className="grid grid-cols-2 gap-2">
                    {availableCities.map((city, idx) => {
                      const cityName = typeof city === 'string' ? city : city.name;
                      const isChecked = formData.cities.includes(cityName);
                      return (
                        <label key={idx} className="flex items-center gap-2 cursor-pointer hover:bg-white rounded-md p-1.5 transition-colors">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              const updated = isChecked
                                ? formData.cities.filter(c => c !== cityName)
                                : [...formData.cities, cityName];
                              setFormData({ ...formData, cities: updated });
                            }}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            disabled={loading}
                          />
                          <span className="text-sm text-gray-700">{cityName}</span>
                        </label>
                      );
                    })}
                  </div>
                  {formData.cities.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-gray-200 flex items-center justify-between">
                      <span className="text-xs text-blue-600 font-medium">{formData.cities.length} city/cities selected</span>
                      <button type="button" onClick={() => setFormData({...formData, cities: []})} className="text-xs text-red-500 hover:text-red-700">Clear all</button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Doctor Image
              </label>
              <div className="flex items-center space-x-4">
                {imagePreview ? (
                  <div className="relative">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="h-32 w-32 rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview(null);
                        setImageFile(null);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      disabled={loading}
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="h-32 w-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center">
                    <PhotoIcon className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                <div>
                  <input
                    type="file"
                    id="doctorImage"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={loading}
                  />
                  <label
                    htmlFor="doctorImage"
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer inline-flex items-center space-x-2 disabled:opacity-50"
                  >
                    <CloudArrowUpIcon className="h-5 w-5" />
                    <span>Upload Image</span>
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Recommended: Square image, 500x500px, max 5MB
                  </p>
                </div>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  Available for Consultation
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPopular"
                  checked={formData.isPopular}
                  onChange={(e) => setFormData({...formData, isPopular: e.target.checked})}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  disabled={loading}
                />
                <label htmlFor="isPopular" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                  Mark as Popular Doctor
                </label>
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
                <span>{mode === 'add' ? 'Add Doctor' : 'Update Doctor'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DoctorFormModal;