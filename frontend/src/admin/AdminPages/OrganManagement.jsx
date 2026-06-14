import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import api from '../../services/api';
import ConfirmModal from '../common/ConfirmModal';
import { AppUrl } from '../../lib/AppUrl';

const OrganManagement = () => {
  const [organs, setOrgans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedOrgan, setSelectedOrgan] = useState(null);
  const [formData, setFormData] = useState({ name: '', isActive: true, image: null });
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => { fetchOrgans(); }, []);

  const fetchOrgans = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/organs');
      if (response.data.success) setOrgans(response.data.organs);
      else toast.error('Failed to fetch organs');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error fetching organs');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (organ = null) => {
    if (organ) {
      setSelectedOrgan(organ);
      setFormData({ name: organ.name, isActive: organ.isActive, image: null });
      setImagePreview(organ.image ? `${AppUrl}/uploads/${organ.image}` : null);
    } else {
      setSelectedOrgan(null);
      setFormData({ name: '', isActive: true, image: null });
      setImagePreview(null);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedOrgan(null);
    setFormData({ name: '', isActive: true, image: null });
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) return toast.error('Name is required');
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('isActive', formData.isActive);
      if (formData.image) data.append('image', formData.image);

      let response;
      if (selectedOrgan) {
        response = await api.put(`/admin/organs/${selectedOrgan._id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await api.post('/admin/organs', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (response.data.success) {
        toast.success(selectedOrgan ? 'Organ updated!' : 'Organ created!');
        handleCloseModal();
        fetchOrgans();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving organ');
    }
  };

  const handleDelete = async () => {
    if (!selectedOrgan) return;
    try {
      const response = await api.delete(`/admin/organs/${selectedOrgan._id}`);
      if (response.data.success) {
        toast.success('Organ deleted');
        setShowDeleteModal(false);
        setSelectedOrgan(null);
        fetchOrgans();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting organ');
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Body Organs</h1>
          <p className="text-sm text-gray-500 mt-1">Manage organs for filtering tests and packages</p>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium">
          <PlusIcon className="h-5 w-5" /> Add Organ
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Image</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {organs.map((organ) => (
                <tr key={organ._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    {organ.image ? (
                      <img src={`${AppUrl}/uploads/${organ.image}`} alt={organ.name} className="h-10 w-10 rounded-lg object-cover border border-gray-200" />
                    ) : (
                      <div className="h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                        <PhotoIcon className="h-6 w-6" />
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-900">{organ.name}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${organ.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {organ.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => handleOpenModal(organ)} className="text-blue-600 hover:text-blue-800 p-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                      <PencilIcon className="h-4.5 w-4.5" style={{width:'18px',height:'18px'}} />
                    </button>
                    <button onClick={() => { setSelectedOrgan(organ); setShowDeleteModal(true); }} className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                      <TrashIcon className="h-4.5 w-4.5" style={{width:'18px',height:'18px'}} />
                    </button>
                  </td>
                </tr>
              ))}
              {organs.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-gray-400">
                    <PhotoIcon className="h-10 w-10 mx-auto mb-2 opacity-40" />
                    <p className="font-medium">No organs found</p>
                    <p className="text-sm">Click "Add Organ" to create your first one.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">{selectedOrgan ? 'Edit Organ' : 'Add Organ'}</h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Organ Name *</label>
                <input
                  type="text" required value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g. Heart, Liver, Kidney..."
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Organ Image</label>
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="h-16 w-16 rounded-xl object-cover border border-gray-200" />
                  ) : (
                    <div className="h-16 w-16 bg-gray-100 rounded-xl flex items-center justify-center border text-gray-400">
                      <PhotoIcon className="h-8 w-8" />
                    </div>
                  )}
                  <label className="cursor-pointer">
                    <span className="px-4 py-2 text-sm font-medium bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
                      {imagePreview ? 'Change Image' : 'Upload Image'}
                    </span>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="isActive" checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700">Active (visible to public)</label>
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={handleCloseModal} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-medium bg-blue-600 text-white rounded-xl hover:bg-blue-700">{selectedOrgan ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => { setShowDeleteModal(false); setSelectedOrgan(null); }}
        onConfirm={handleDelete}
        title="Delete Organ"
        message={`Are you sure you want to delete "${selectedOrgan?.name}"? This will remove it from all tests and packages.`}
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
};

export default OrganManagement;
