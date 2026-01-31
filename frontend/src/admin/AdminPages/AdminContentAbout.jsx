// src/pages/admin/AdminContentAbout.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  InformationCircleIcon,
  PencilIcon,
  PhotoIcon,
  CheckCircleIcon,
  XCircleIcon,
  TrashIcon,
  PlusIcon,
  CloudArrowUpIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import {
  InformationCircleIcon as InformationCircleIconSolid
} from '@heroicons/react/24/solid';
import api from '../../services/api';
import StatCard from '../common/StatCard';
import AboutFormModal from '../common/AboutFormModal';
import ConfirmModal from '../common/ConfirmModal';

const AdminContentAbout = () => {
  const [aboutContent, setAboutContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteImageModal, setShowDeleteImageModal] = useState(false);
  const [imageToDelete, setImageToDelete] = useState(null);

  useEffect(() => {
    fetchAboutContent();
  }, []);

  // ==================== API FUNCTIONS ====================

  const fetchAboutContent = async () => {
    try {
      setLoading(true);
      // Note: You'll need to create this endpoint in your backend
      const response = await api.get('/admin/about');
      
      if (response.data.success) {
        setAboutContent(response.data.about || {});
      } else {
        toast.error('Failed to fetch about content');
      }
    } catch (error) {
      console.error('Error fetching about content:', error);
      toast.error(error.response?.data?.message || 'Failed to load about content');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAbout = async (formData, images) => {
    try {
      const formDataToSend = new FormData();
      
      // Append form data
      Object.keys(formData).forEach(key => {
        if (key === 'journey' || key === 'whyChooseUs' || key === 'boardOfDirectors') {
          formDataToSend.append(key, JSON.stringify(formData[key]));
        } else if (formData[key] !== undefined) {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      // Append new images
      images.forEach((image, index) => {
        formDataToSend.append(`images`, image);
      });
      
      // Note: You'll need to create this endpoint in your backend
      const response = await api.put('/admin/about', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        toast.success('About content updated successfully');
        setShowEditModal(false);
        fetchAboutContent();
        return true;
      }
    } catch (error) {
      console.error('Error updating about content:', error);
      toast.error(error.response?.data?.message || 'Failed to update about content');
      throw error;
    }
  };

  const handleDeleteImage = async (imageUrl) => {
    try {
      // Note: You'll need to create this endpoint in your backend
      const response = await api.delete(`/admin/about/images`, {
        data: { imageUrl }
      });
      
      if (response.data.success) {
        toast.success('Image deleted successfully');
        setShowDeleteImageModal(false);
        setImageToDelete(null);
        fetchAboutContent();
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      toast.error('Failed to delete image');
    }
  };

  const handleToggleStatus = async () => {
    try {
      const newStatus = !aboutContent?.isActive;
      // Note: You'll need to create this endpoint in your backend
      const response = await api.patch('/admin/about/status', {
        isActive: newStatus
      });
      
      if (response.data.success) {
        toast.success(`About page ${newStatus ? 'activated' : 'deactivated'} successfully`);
        fetchAboutContent();
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('Failed to update status');
    }
  };

  // ==================== UTILITY FUNCTIONS ====================

  const statCards = [
    {
      title: 'Page Status',
      value: aboutContent?.isActive ? 'Active' : 'Inactive',
      icon: aboutContent?.isActive ? CheckCircleIcon : XCircleIcon,
      color: aboutContent?.isActive ? 'bg-green-500' : 'bg-red-500',
      description: aboutContent?.isActive ? 'Page is live' : 'Page is hidden'
    },
    {
      title: 'Journey Points',
      value: aboutContent?.journey?.length || 0,
      icon: InformationCircleIconSolid,
      color: 'bg-blue-500',
      description: 'Milestones shown'
    },
    {
      title: 'Why Choose Us',
      value: aboutContent?.whyChooseUs?.length || 0,
      icon: CheckCircleIcon,
      color: 'bg-purple-500',
      description: 'Features listed'
    },
    {
      title: 'Board Members',
      value: aboutContent?.boardOfDirectors?.length || 0,
      icon: InformationCircleIcon,
      color: 'bg-yellow-500',
      description: 'Leadership team'
    }
  ];

  // ==================== RENDER FUNCTIONS ====================

  const renderImageGallery = () => {
    if (!aboutContent?.images || aboutContent.images.length === 0) {
      return (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
          <PhotoIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No images uploaded</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Add images in the edit mode
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {aboutContent.images.map((image, index) => (
          <div key={index} className="relative group">
            <img
              src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${image}`}
              alt={`About image ${index + 1}`}
              className="h-48 w-full object-cover rounded-lg"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
              <button
                onClick={() => {
                  setImageToDelete(image);
                  setShowDeleteImageModal(true);
                }}
                className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                title="Delete image"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderJourney = () => {
    if (!aboutContent?.journey || aboutContent.journey.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No journey milestones added
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {aboutContent.journey.map((item, index) => (
          <div key={index} className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <span className="text-blue-600 dark:text-blue-300 font-bold">{item.year}</span>
              </div>
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white">{item.title}</h4>
              <p className="text-gray-600 dark:text-gray-400 mt-1">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderWhyChooseUs = () => {
    if (!aboutContent?.whyChooseUs || aboutContent.whyChooseUs.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No features added
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {aboutContent.whyChooseUs.map((item, index) => (
          <div key={index} className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                {item.icon ? (
                  <span className="text-2xl">{item.icon}</span>
                ) : (
                  <CheckCircleIcon className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                )}
              </div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white">{item.title}</h4>
            </div>
            <p className="text-gray-600 dark:text-gray-400">{item.description}</p>
          </div>
        ))}
      </div>
    );
  };

  const renderBoardOfDirectors = () => {
    if (!aboutContent?.boardOfDirectors || aboutContent.boardOfDirectors.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No board members added
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {aboutContent.boardOfDirectors.map((member, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="p-6">
              {member.image ? (
                <img
                  src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${member.image}`}
                  alt={member.name}
                  className="h-32 w-32 rounded-full mx-auto object-cover mb-4"
                />
              ) : (
                <div className="h-32 w-32 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl text-white font-bold">
                    {member.name.charAt(0)}
                  </span>
                </div>
              )}
              <h4 className="text-xl font-bold text-gray-900 dark:text-white text-center">{member.name}</h4>
              <p className="text-blue-600 dark:text-blue-400 text-center font-medium">{member.position}</p>
              <p className="text-gray-600 dark:text-gray-400 text-center mt-3">{member.description}</p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ==================== LOADING STATE ====================

  if (loading && !aboutContent) {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">About Page Content</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage about page content and sections</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button
            onClick={() => setShowEditModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center space-x-2 transition-colors"
          >
            <PencilIcon className="h-5 w-5" />
            <span>Edit Content</span>
          </button>
          <button
            onClick={handleToggleStatus}
            className={`px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors ${
              aboutContent?.isActive
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {aboutContent?.isActive ? (
              <>
                <XCircleIcon className="h-5 w-5" />
                <span>Deactivate Page</span>
              </>
            ) : (
              <>
                <CheckCircleIcon className="h-5 w-5" />
                <span>Activate Page</span>
              </>
            )}
          </button>
          <button
            onClick={fetchAboutContent}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-2 transition-colors"
          >
            <ArrowPathIcon className="h-5 w-5" />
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

      {/* Page Preview */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">About Page Preview</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              aboutContent?.isActive
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            }`}>
              {aboutContent?.isActive ? 'Live' : 'Hidden'}
            </span>
          </div>

          {/* Hero Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Hero Section</h3>
            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {aboutContent?.title || 'About Us Title'}
              </h1>
              <h2 className="text-xl text-gray-600 dark:text-gray-300 mb-4">
                {aboutContent?.subtitle || 'About Us Subtitle'}
              </h2>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {aboutContent?.description || 'About us description...'}
              </p>
            </div>
          </div>

          {/* Images Gallery */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Image Gallery</h3>
            {renderImageGallery()}
          </div>

          {/* Mission & Vision */}
          {(aboutContent?.missionTitle || aboutContent?.visionTitle) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {aboutContent.missionTitle && (
                <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {aboutContent.missionTitle}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {aboutContent.missionDescription}
                  </p>
                </div>
              )}
              {aboutContent.visionTitle && (
                <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {aboutContent.visionTitle}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {aboutContent.visionDescription}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Our Journey */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Our Journey</h3>
            {renderJourney()}
          </div>

          {/* Why Choose Us */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Why Choose Us</h3>
            {renderWhyChooseUs()}
          </div>

          {/* Board of Directors */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Board of Directors</h3>
            {renderBoardOfDirectors()}
          </div>
        </div>
      </div>

      {/* Edit About Modal */}
      <AboutFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleUpdateAbout}
        aboutContent={aboutContent}
      />

      {/* Delete Image Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteImageModal}
        onClose={() => {
          setShowDeleteImageModal(false);
          setImageToDelete(null);
        }}
        onConfirm={() => handleDeleteImage(imageToDelete)}
        title="Delete Image"
        message="Are you sure you want to delete this image? This action cannot be undone."
        confirmText="Delete Image"
        confirmColor="red"
        icon={PhotoIcon}
      />
    </div>
  );
};

export default AdminContentAbout;