import React, { useState } from 'react';
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Edit2, 
  Save, 
  X,
  Shield,
  CheckCircle
} from 'lucide-react';

function Profile() {
  // User data state
  const [userData, setUserData] = useState({
    name: 'Guest User',
    email: 'guest@example.com',
    phone: '+1 (555) 123-4567',
    address: '123 Main Street, New York, NY 10001',
    dateOfBirth: '1990-01-01',
    gender: 'Male'
  });

  const [isEditing, setIsEditing] = useState(false);
  const [tempData, setTempData] = useState({ ...userData });

  // Handle edit start
  const handleEditClick = () => {
    setTempData({ ...userData });
    setIsEditing(true);
  };

  // Handle save
  const handleSaveClick = () => {
    setUserData({ ...tempData });
    setIsEditing(false);
  };

  // Handle cancel
  const handleCancelClick = () => {
    setIsEditing(false);
    setTempData({ ...userData });
  };

  // Handle input change
  const handleInputChange = (field, value) => {
    setTempData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Profile</h1>
        <p className="text-gray-600 mt-2">Manage your personal information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - User Avatar & Basic Info */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
            {/* User Avatar */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-32 h-32 rounded-full bg-gradient-to-r from-blue-600 to-blue-400 flex items-center justify-center mb-4">
                <User size={48} className="text-white" />
              </div>
              {!isEditing ? (
                <h2 className="text-2xl font-bold text-gray-800 mb-1">{userData.name}</h2>
              ) : (
                <input
                  type="text"
                  value={tempData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="text-2xl font-bold text-center bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 w-full mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
              <div className="flex items-center text-gray-600 mb-4">
                <Shield size={16} className="mr-2" />
                <span className="text-sm">Verified User</span>
              </div>
            </div>

            {/* Edit Profile Button */}
            <div className="mb-6">
              {!isEditing ? (
                <button
                  onClick={handleEditClick}
                  className="w-full flex items-center justify-center py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Edit2 size={20} className="mr-3" />
                  Edit Profile
                </button>
              ) : (
                <div className="flex space-x-3">
                  <button
                    onClick={handleSaveClick}
                    className="flex-1 flex items-center justify-center py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Save size={20} className="mr-2" />
                    Save Changes
                  </button>
                  <button
                    onClick={handleCancelClick}
                    className="flex-1 flex items-center justify-center py-3 px-4 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    <X size={20} className="mr-2" />
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Account Status */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <CheckCircle size={20} className="text-blue-600 mr-2" />
                <h3 className="font-semibold text-gray-800">Account Status</h3>
              </div>
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-xs text-gray-500 mt-1">Last updated: Today</p>
            </div>
          </div>
        </div>

        {/* Right Column - User Details */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200">
            {/* Header */}
            <div className="border-b border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-800">Personal Information</h2>
              <p className="text-gray-600 text-sm mt-1">Update your personal details</p>
            </div>

            {/* User Details Form */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Phone Number */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Phone size={16} className="mr-2" />
                    Phone Number
                  </label>
                  {!isEditing ? (
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-800">{userData.phone}</p>
                    </div>
                  ) : (
                    <input
                      type="tel"
                      value={tempData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter phone number"
                    />
                  )}
                </div>

                {/* Email Address */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Mail size={16} className="mr-2" />
                    Email Address
                  </label>
                  {!isEditing ? (
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-800">{userData.email}</p>
                    </div>
                  ) : (
                    <input
                      type="email"
                      value={tempData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter email address"
                    />
                  )}
                </div>

                {/* Address */}
                <div className="md:col-span-2 space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <MapPin size={16} className="mr-2" />
                    Address
                  </label>
                  {!isEditing ? (
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-800">{userData.address}</p>
                    </div>
                  ) : (
                    <textarea
                      value={tempData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter your address"
                      rows="3"
                    />
                  )}
                </div>

                {/* Date of Birth */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Calendar size={16} className="mr-2" />
                    Date of Birth
                  </label>
                  {!isEditing ? (
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-800">{userData.dateOfBirth}</p>
                    </div>
                  ) : (
                    <input
                      type="date"
                      value={tempData.dateOfBirth}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                {/* Gender */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <User size={16} className="mr-2" />
                    Gender
                  </label>
                  {!isEditing ? (
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-800">{userData.gender}</p>
                    </div>
                  ) : (
                    <select
                      value={tempData.gender}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Additional Info (Read-only) */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Account Created</p>
                    <p className="font-medium">January 15, 2024</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Last Login</p>
                    <p className="font-medium">Today, 10:30 AM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;