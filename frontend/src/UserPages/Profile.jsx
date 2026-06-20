import React, { useState, useEffect } from 'react';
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
import { useSelector } from 'react-redux';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE } from '../lib/AppUrl';

function Profile() {
  const { token } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Raw user data from API
  const [rawUser, setRawUser] = useState(null);
  // Display-friendly user data
  const [displayUser, setDisplayUser] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    gender: ''
  });
  // Data for editing (a copy of rawUser with defaults)
  const [editData, setEditData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Fetch profile on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/user/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const { user } = response.data;
      setRawUser(user);

      // Format address
      const primaryAddress = user.addresses?.find(addr => addr.isDefault) || user.addresses?.[0];
      const addressString = primaryAddress
        ? `${primaryAddress.addressLine1}, ${primaryAddress.city}, ${primaryAddress.state} - ${primaryAddress.pincode}`
        : 'No address added';

      // Set display values (user-friendly formatting)
      setDisplayUser({
        name: user.fullName || user.phoneNumber,
        email: user.email || '',
        phone: user.phoneNumber,
        address: addressString,
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
        gender: user.gender
          ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1)
          : 'Not specified'
      });

      setError(null);
    } catch (err) {
      setError('Failed to load profile');
      toast.error('Could not load profile data');
    } finally {
      setLoading(false);
    }
  };

  // Start editing: copy raw data into editData (with defaults)
  const handleEditClick = () => {
    if (!rawUser) return;
    setEditData({
      fullName: rawUser.fullName || rawUser.phoneNumber || '',
      email: rawUser.email || '',
      dateOfBirth: rawUser.dateOfBirth ? rawUser.dateOfBirth.split('T')[0] : '',
      gender: rawUser.gender || 'male' // default to male if not set
    });
    setIsEditing(true);
  };

  // Handle input changes in edit mode
  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Save changes
  const handleSaveClick = async () => {
    // Build payload only with fields that have changed (optional, but we send all)
    const payload = {
      fullName: editData.fullName,
      email: editData.email,
      dateOfBirth: editData.dateOfBirth,
      gender: editData.gender.toLowerCase() // ensure lowercase
    };

    try {
      await axios.put(`${API_BASE}/user/profile`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Profile updated successfully!');
      // Refresh profile to get latest data
      await fetchProfile();
      setIsEditing(false);
    } catch (err) {
      console.error('Update error:', err.response?.data);
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    setEditData(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 p-8">
        <p>{error}</p>
        <button
          onClick={fetchProfile}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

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
                <h2 className="text-2xl font-bold text-gray-800 mb-1">{displayUser.name}</h2>
              ) : (
                <input
                  type="text"
                  value={editData?.fullName || ''}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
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
                {/* Phone Number - Read Only */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Phone size={16} className="mr-2" />
                    Phone Number
                  </label>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-gray-800">{displayUser.phone}</p>
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Mail size={16} className="mr-2" />
                    Email Address
                  </label>
                  {!isEditing ? (
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-800">{displayUser.email || 'Not provided'}</p>
                    </div>
                  ) : (
                    <input
                      type="email"
                      value={editData?.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter email address"
                    />
                  )}
                </div>

                {/* Address - Display only (no edit) */}
                <div className="md:col-span-2 space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <MapPin size={16} className="mr-2" />
                    Address
                  </label>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-gray-800">{displayUser.address}</p>
                  </div>
                </div>

                {/* Date of Birth */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Calendar size={16} className="mr-2" />
                    Date of Birth
                  </label>
                  {!isEditing ? (
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-800">{displayUser.dateOfBirth || 'Not provided'}</p>
                    </div>
                  ) : (
                    <input
                      type="date"
                      value={editData?.dateOfBirth || ''}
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
                      <p className="text-gray-800">{displayUser.gender}</p>
                    </div>
                  ) : (
                    <select
                      value={editData?.gender || 'male'}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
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
                    <p className="font-medium">
                      {rawUser?.createdAt ? new Date(rawUser.createdAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Last Login</p>
                    <p className="font-medium">
                      {rawUser?.lastLogin ? new Date(rawUser.lastLogin).toLocaleString() : 'N/A'}
                    </p>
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