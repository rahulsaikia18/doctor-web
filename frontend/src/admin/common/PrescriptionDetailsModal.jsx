// src/components/admin/PrescriptionDetailsModal.jsx
import React, { useState } from 'react';
import { AppUrl } from '../../lib/AppUrl';
import {
  XMarkIcon,
  UserIcon,
  PhoneIcon,
  CalendarIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

const PrescriptionDetailsModal = ({ 
  isOpen, 
  onClose, 
  prescription, 
  onStatusUpdate,
  formatDate,
  getStatusColor
}) => {
  const [status, setStatus] = useState(prescription?.status || '');
  const [notes, setNotes] = useState(prescription?.notes || '');
  const [isImageOpen, setIsImageOpen] = useState(false);

  if (!isOpen || !prescription) return null;

  const getFileUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    const base = AppUrl.endsWith('/') ? AppUrl.slice(0, -1) : AppUrl;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${cleanPath}`;
  };

  const statusOptions = [
    { value: 'pending', label: 'Pending', icon: ClockIcon },
    { value: 'processing', label: 'Processing', icon: ClipboardDocumentListIcon },
    { value: 'reviewed', label: 'Reviewed', icon: DocumentTextIcon },
    { value: 'approved', label: 'Approved', icon: CheckCircleIcon },
    { value: 'rejected', label: 'Rejected', icon: XCircleIcon }
  ];

  const handleStatusUpdate = () => {
    if (status !== prescription.status) {
      onStatusUpdate(prescription._id, status, notes);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Prescription Details</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                #{prescription.prescriptionId || `PR${prescription._id.slice(-8)}`}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Prescription Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Patient Information</h3>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <UserIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900 dark:text-white">{prescription.name || prescription.user?.fullName || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <PhoneIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-900 dark:text-white">{prescription.phoneNumber || prescription.user?.phoneNumber || 'N/A'}</span>
                  </div>
                  {prescription.email && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-900 dark:text-white">{prescription.email}</span>
                    </div>
                  )}
                  {prescription.city && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-900 dark:text-white">{prescription.city}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Prescription Details</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Date:</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {formatDate(prescription.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Status:</span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(prescription.status)}`}>
                      {prescription.status.charAt(0).toUpperCase() + prescription.status.slice(1)}
                    </span>
                  </div>
                  {prescription.validUntil && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Valid Until:</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Date(prescription.validUntil).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Uploaded Prescription */}
            {prescription.prescriptionFile && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Uploaded Prescription Document</h3>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <a 
                      href={getFileUrl(prescription.prescriptionFile)} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <DocumentTextIcon className="h-5 w-5" />
                      <span>View Full Document</span>
                    </a>
                    {prescription.prescriptionFile.match(/\.(jpg|jpeg|png|gif)$/i) && (
                      <button
                        onClick={() => setIsImageOpen(true)}
                        className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        <span>View Image</span>
                      </button>
                    )}
                  </div>
                  {prescription.prescriptionFile.match(/\.(jpg|jpeg|png|gif)$/i) && (
                    <div className="mt-4 cursor-pointer" onClick={() => setIsImageOpen(true)}>
                      <img 
                        src={getFileUrl(prescription.prescriptionFile)} 
                        alt="Prescription Preview" 
                        className="max-w-full h-auto rounded shadow-sm border border-gray-200 dark:border-gray-600 hover:opacity-90 transition-opacity"
                        style={{ maxHeight: '300px' }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Diagnosis & Symptoms */}
            {(prescription.diagnosis || prescription.symptoms) && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Medical Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prescription.diagnosis && (
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Diagnosis</h4>
                      <p className="text-sm text-gray-900 dark:text-white">{prescription.diagnosis}</p>
                    </div>
                  )}
                  {prescription.symptoms && (
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Symptoms</h4>
                      <p className="text-sm text-gray-900 dark:text-white">{prescription.symptoms}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Medications */}
            {prescription.medications && prescription.medications.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Medications</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Medication
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Dosage
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Frequency
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Duration
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Instructions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {prescription.medications.map((med, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {med.name}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {med.type}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-900 dark:text-white">
                              {med.dosage}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-900 dark:text-white">
                              {med.frequency}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-900 dark:text-white">
                              {med.duration}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-900 dark:text-white">
                              {med.instructions || 'As directed'}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Instructions & Notes */}
            {prescription.instructions && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Doctor's Instructions</h3>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                    {prescription.instructions}
                  </p>
                </div>
              </div>
            )}

            {/* Update Status */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Update Prescription Status</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {statusOptions.map((option) => {
                      const Icon = option.icon;
                      const isSelected = status === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setStatus(option.value)}
                          className={`p-3 rounded-lg border flex flex-col items-center justify-center transition-colors ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                              : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Icon className={`h-5 w-5 mb-1 ${
                            isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'
                          }`} />
                          <span className={`text-xs font-medium ${
                            isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
                          }`}>
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Add any notes or comments..."
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleStatusUpdate}
                    disabled={status === prescription.status}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                    <span>Update Status</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Image Overlay */}
      {isImageOpen && prescription.prescriptionFile?.match(/\.(jpg|jpeg|png|gif)$/i) && (
        <div 
          className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setIsImageOpen(false)}
        >
          <button 
            onClick={() => setIsImageOpen(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors bg-black/50 p-2 rounded-full"
          >
            <XMarkIcon className="h-8 w-8" />
          </button>
          <img 
            src={getFileUrl(prescription.prescriptionFile)} 
            alt="Prescription Full" 
            className="max-w-full max-h-full object-contain cursor-default"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default PrescriptionDetailsModal;