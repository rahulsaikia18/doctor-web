import React, { useState, useEffect } from 'react';
import {
  User,
  Phone,
  Mail,
  Calendar,
  Edit2,
  Save,
  X,
  Shield,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import toast from 'react-hot-toast';
import { AppUrl } from '../../lib/AppUrl';

const AdminProfile = () => {
  const { token } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rawUser, setRawUser] = useState(null);
  
  const [displayUser, setDisplayUser] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: ''
  });
  
  const [editData, setEditData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${AppUrl}/api/public/user/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const { user } = response.data;
      setRawUser(user);

      setDisplayUser({
        name: user.fullName || user.phoneNumber || 'Admin User',
        email: user.email || '',
        phone: user.phoneNumber || '',
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
        gender: user.gender
          ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1)
          : 'Not specified'
      });
      setError(null);
    } catch (err) {
      setError('Failed to load admin profile');
      toast.error('Could not load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = () => {
    if (!rawUser) return;
    setEditData({
      fullName: rawUser.fullName || rawUser.phoneNumber || '',
      email: rawUser.email || '',
      dateOfBirth: rawUser.dateOfBirth ? rawUser.dateOfBirth.split('T')[0] : '',
      gender: rawUser.gender || 'male'
    });
    setIsEditing(true);
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveClick = async () => {
    setSaving(true);
    const payload = {
      fullName: editData.fullName,
      email: editData.email,
      dateOfBirth: editData.dateOfBirth,
      gender: editData.gender.toLowerCase()
    };

    try {
      await axios.put(`${AppUrl}/api/public/user/profile`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Admin profile updated successfully!');
      await fetchProfile();
      setIsEditing(false);
    } catch (err) {
      console.error('Update error:', err);
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    setEditData(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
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
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Profile</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your administrative account details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - User Avatar & Basic Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex flex-col items-center mb-6">
              <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center mb-4 shadow-lg">
                <User size={40} className="text-white" />
              </div>
              {!isEditing ? (
                <h2 className="text-xl font-bold text-gray-900 mb-1">{displayUser.name}</h2>
              ) : (
                <input
                  type="text"
                  value={editData?.fullName || ''}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className="text-xl font-bold text-center bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 w-full mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
              <div className="flex items-center text-blue-600 mb-4 bg-blue-50 px-3 py-1 rounded-full">
                <Shield size={14} className="mr-1.5" />
                <span className="text-xs font-semibold uppercase tracking-wider">Super Admin</span>
              </div>
            </div>

            {/* Edit Profile Button */}
            <div className="mb-6">
              {!isEditing ? (
                <button
                  onClick={handleEditClick}
                  className="w-full flex items-center justify-center py-2.5 px-4 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <Edit2 size={16} className="mr-2" />
                  Edit Details
                </button>
              ) : (
                <div className="flex flex-col space-y-2">
                  <button
                    onClick={handleSaveClick}
                    disabled={saving}
                    className="w-full flex items-center justify-center py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
                  >
                    {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={handleCancelClick}
                    disabled={saving}
                    className="w-full flex items-center justify-center py-2.5 px-4 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-60"
                  >
                    <X size={16} className="mr-2" />
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="bg-green-50 rounded-lg p-4 border border-green-100">
              <div className="flex items-center mb-1">
                <CheckCircle size={16} className="text-green-600 mr-2" />
                <h3 className="font-semibold text-green-900 text-sm">Account Status</h3>
              </div>
              <p className="text-xs text-green-700 font-medium ml-6">Active & Verified</p>
            </div>
          </div>
        </div>

        {/* Right Column - User Details */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-100 px-6 py-4 bg-gray-50/50">
              <h2 className="text-lg font-semibold text-gray-900">Personal Information</h2>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Phone Number - Read Only */}
                <div className="space-y-1.5">
                  <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <Phone size={14} className="mr-1.5" />
                    Registered Phone
                  </label>
                  <div className="px-3 py-2.5 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-gray-900 font-medium text-sm">{displayUser.phone}</p>
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <Mail size={14} className="mr-1.5" />
                    Email Address
                  </label>
                  {!isEditing ? (
                    <div className="px-3 py-2.5 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-900 font-medium text-sm">{displayUser.email || 'Not provided'}</p>
                    </div>
                  ) : (
                    <input
                      type="email"
                      value={editData?.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="admin@example.com"
                    />
                  )}
                </div>

                {/* Date of Birth */}
                <div className="space-y-1.5">
                  <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <Calendar size={14} className="mr-1.5" />
                    Date of Birth
                  </label>
                  {!isEditing ? (
                    <div className="px-3 py-2.5 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-900 font-medium text-sm">{displayUser.dateOfBirth || 'Not provided'}</p>
                    </div>
                  ) : (
                    <input
                      type="date"
                      value={editData?.dateOfBirth || ''}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  )}
                </div>

                {/* Gender */}
                <div className="space-y-1.5">
                  <label className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <User size={14} className="mr-1.5" />
                    Gender
                  </label>
                  {!isEditing ? (
                    <div className="px-3 py-2.5 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-900 font-medium text-sm">{displayUser.gender}</p>
                    </div>
                  ) : (
                    <select
                      value={editData?.gender || 'male'}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Additional Info (Read-only) */}
              <div className="mt-8 pt-6 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Account Security & Activity</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Account Created</p>
                    <p className="font-semibold text-gray-900 text-sm">
                      {rawUser?.createdAt ? new Date(rawUser.createdAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Last Login</p>
                    <p className="font-semibold text-gray-900 text-sm">
                      {rawUser?.lastLogin ? new Date(rawUser.lastLogin).toLocaleString() : 'Just now'}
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
};

export default AdminProfile;
