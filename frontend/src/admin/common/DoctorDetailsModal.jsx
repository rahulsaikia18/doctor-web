// src/components/admin/DoctorDetailsModal.jsx
import React from 'react';
import { 
  XMarkIcon, 
  AcademicCapIcon, 
  CurrencyRupeeIcon, 
  MapPinIcon,
  LanguageIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  CalendarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { AppUrl } from '../../lib/AppUrl';

const DoctorDetailsModal = ({ 
  isOpen, 
  onClose, 
  doctor, 
  formatCurrency, 
  renderStars,
  getStatusColor 
}) => {
  if (!isOpen || !doctor) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Doctor Details</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Header with Image and Basic Info */}
            <div className="flex flex-col md:flex-row md:items-start gap-6">
              <div className="flex-shrink-0">
                <div className="h-48 w-48 rounded-lg overflow-hidden bg-gray-200">
                  {doctor.image ? (
                    <img 
                      src={`${AppUrl}${doctor.image}`} 
                      alt={doctor.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="text-4xl font-bold">{doctor.name?.charAt(0)}</div>
                        <div className="text-sm mt-2">No Image</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{doctor.name}</h3>
                    <div className="flex items-center mt-2">
                      {renderStars(doctor.rating)}
                      <span className="ml-2 text-sm text-gray-600">
                        {doctor.rating?.toFixed(1) || '0.0'} rating
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getStatusColor(doctor.isAvailable)}`}>
                      {doctor.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                    {doctor.isPopular && (
                      <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        Popular Doctor
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <AcademicCapIcon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Specialization</p>
                      <p className="font-medium text-gray-900">{doctor.specialization}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Experience</p>
                      <p className="font-medium text-gray-900">{doctor.experience} years</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <CurrencyRupeeIcon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Consultation Fee</p>
                      <p className="font-medium text-gray-900">{formatCurrency(doctor.consultationFee)}</p>
                    </div>
                  </div>
                  
                  {doctor.state && (
                    <div className="flex items-center space-x-3">
                      <MapPinIcon className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">State</p>
                        <p className="font-medium text-gray-900">{doctor.state.name || doctor.state}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Languages */}
            {doctor.languages && doctor.languages.length > 0 && (
              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center space-x-2 mb-4">
                  <LanguageIcon className="h-5 w-5 text-gray-400" />
                  <h4 className="text-lg font-semibold text-gray-900">Languages</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {doctor.languages.map((lang, index) => (
                    <span key={index} className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Cities */}
            {doctor.cities && doctor.cities.length > 0 && (
              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center space-x-2 mb-4">
                  <MapPinIcon className="h-5 w-5 text-gray-400" />
                  <h4 className="text-lg font-semibold text-gray-900">Cities</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {doctor.cities.map((city, index) => (
                    <span key={index} className="px-3 py-2 bg-green-50 text-green-700 rounded-lg">
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Info */}
            <div className="border-t border-gray-200 pt-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Availability Status</span>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(doctor.isAvailable)}`}>
                    {doctor.isAvailable ? 'Active' : 'Inactive'}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Popular Status</span>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${doctor.isPopular ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                    {doctor.isPopular ? 'Popular' : 'Regular'}
                  </span>
                </div>
              </div>
            </div>

            {/* Metadata */}
            {doctor.createdAt && (
              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Metadata</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">Created:</span>
                    <span className="text-gray-900">
                      {new Date(doctor.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {doctor.updatedAt && (
                    <div className="flex items-center space-x-2">
                      <ClockIcon className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">Last Updated:</span>
                      <span className="text-gray-900">
                        {new Date(doctor.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailsModal;