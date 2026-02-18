// src/components/admin/AboutFormModal.jsx
import React, { useState, useEffect } from 'react';
import { XMarkIcon, PlusIcon, TrashIcon, PhotoIcon } from '@heroicons/react/24/outline';

const AboutFormModal = ({ isOpen, onClose, onSubmit, aboutContent }) => {
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    missionTitle: '',
    missionDescription: '',
    visionTitle: '',
    visionDescription: '',
    journey: [],
    whyChooseUs: [],
    boardOfDirectors: [],
    isActive: true
  });
  
  const [newImages, setNewImages] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Form sections
  const [journeyItem, setJourneyItem] = useState({ year: '', title: '', description: '' });
  const [whyChooseUsItem, setWhyChooseUsItem] = useState({ title: '', description: '', icon: '✅' });
  const [boardMember, setBoardMember] = useState({ 
    name: '', 
    position: '', 
    description: '', 
    image: null,
    imageFile: null 
  });

  useEffect(() => {
    if (aboutContent) {
      setFormData({
        title: aboutContent.title || '',
        subtitle: aboutContent.subtitle || '',
        description: aboutContent.description || '',
        missionTitle: aboutContent.missionTitle || '',
        missionDescription: aboutContent.missionDescription || '',
        visionTitle: aboutContent.visionTitle || '',
        visionDescription: aboutContent.visionDescription || '',
        journey: aboutContent.journey || [],
        whyChooseUs: aboutContent.whyChooseUs || [],
        boardOfDirectors: aboutContent.boardOfDirectors || [],
        isActive: aboutContent.isActive !== undefined ? aboutContent.isActive : true
      });
    }
  }, [aboutContent, isOpen]);

  const resetForm = () => {
    setJourneyItem({ year: '', title: '', description: '' });
    setWhyChooseUsItem({ title: '', description: '', icon: '✅' });
    setBoardMember({ name: '', position: '', description: '', image: null, imageFile: null });
    setNewImages([]);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const validImages = files.filter(file => 
      file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024
    );
    
    if (validImages.length !== files.length) {
      alert('Please upload valid image files (max 5MB each)');
    }
    
    setNewImages([...newImages, ...validImages]);
  };

  const removeNewImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
  };

  const addJourneyItem = () => {
    if (journeyItem.year && journeyItem.title) {
      setFormData({
        ...formData,
        journey: [...formData.journey, { ...journeyItem }]
      });
      setJourneyItem({ year: '', title: '', description: '' });
    } else {
      alert('Year and Title are required for journey milestones');
    }
  };

  const removeJourneyItem = (index) => {
    setFormData({
      ...formData,
      journey: formData.journey.filter((_, i) => i !== index)
    });
  };

  const addWhyChooseUsItem = () => {
    if (whyChooseUsItem.title && whyChooseUsItem.description) {
      setFormData({
        ...formData,
        whyChooseUs: [...formData.whyChooseUs, { ...whyChooseUsItem }]
      });
      setWhyChooseUsItem({ title: '', description: '', icon: '✅' });
    } else {
      alert('Title and Description are required for features');
    }
  };

  const removeWhyChooseUsItem = (index) => {
    setFormData({
      ...formData,
      whyChooseUs: formData.whyChooseUs.filter((_, i) => i !== index)
    });
  };

  const addBoardMember = () => {
    if (boardMember.name && boardMember.position) {
      const newMember = {
        name: boardMember.name,
        position: boardMember.position,
        description: boardMember.description,
        image: boardMember.imageFile ? URL.createObjectURL(boardMember.imageFile) : '',
        imageFile: boardMember.imageFile // Store the file object separately
      };
      
      setFormData({
        ...formData,
        boardOfDirectors: [...formData.boardOfDirectors, newMember]
      });
      
      setBoardMember({ name: '', position: '', description: '', image: null, imageFile: null });
    } else {
      alert('Name and Position are required for board members');
    }
  };

  const removeBoardMember = (index) => {
    setFormData({
      ...formData,
      boardOfDirectors: formData.boardOfDirectors.filter((_, i) => i !== index)
    });
  };

  const handleBoardMemberImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      setBoardMember({ 
        ...boardMember, 
        image: URL.createObjectURL(file),
        imageFile: file 
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      alert('Title is required');
      return;
    }
    
    if (!formData.description.trim()) {
      alert('Description is required');
      return;
    }

    try {
      setLoading(true);
      
      // Prepare board members data
      const boardMembersData = formData.boardOfDirectors.map(member => ({
        name: member.name,
        position: member.position,
        description: member.description,
        // Image will be handled via file upload separately
        image: member.imageFile || member.image
      }));

      // Prepare form data for submission
      const dataToSubmit = {
        ...formData,
        boardOfDirectors: boardMembersData
      };

      // Pass new images and board member files separately
      await onSubmit(dataToSubmit, newImages);
      resetForm();
    } catch (error) {
      console.error('Form submission error:', error);
      alert('Failed to save changes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {aboutContent ? 'Edit About Page' : 'Add About Page Content'}
            </h2>
            <button
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              disabled={loading}
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Hero Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Hero Section</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="About Us"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({...formData, subtitle: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Learn more about our journey"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Write about your organization..."
                  disabled={loading}
                />
              </div>
            </div>

            {/* Mission & Vision */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Mission</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Mission Title
                  </label>
                  <input
                    type="text"
                    value={formData.missionTitle}
                    onChange={(e) => setFormData({...formData, missionTitle: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Our Mission"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Mission Description
                  </label>
                  <textarea
                    value={formData.missionDescription}
                    onChange={(e) => setFormData({...formData, missionDescription: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Describe your mission..."
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Vision</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Vision Title
                  </label>
                  <input
                    type="text"
                    value={formData.visionTitle}
                    onChange={(e) => setFormData({...formData, visionTitle: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Our Vision"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Vision Description
                  </label>
                  <textarea
                    value={formData.visionDescription}
                    onChange={(e) => setFormData({...formData, visionDescription: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Describe your vision..."
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {/* Images Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Gallery Images</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Upload New Images
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
                  <input
                    type="file"
                    id="about-images"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={loading}
                  />
                  <label
                    htmlFor="about-images"
                    className="flex flex-col items-center justify-center cursor-pointer"
                  >
                    <PhotoIcon className="h-12 w-12 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload images or drag and drop
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      PNG, JPG, GIF up to 5MB each
                    </span>
                  </label>
                </div>
              </div>

              {newImages.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    New Images ({newImages.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {newImages.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(image)}
                          alt={`New ${index}`}
                          className="h-20 w-20 object-cover rounded"
                        />
                        <button
                          type="button"
                          onClick={() => removeNewImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          disabled={loading}
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Journey Timeline */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Our Journey</h3>
              
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={journeyItem.year}
                    onChange={(e) => setJourneyItem({...journeyItem, year: e.target.value})}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Year (e.g., 2024)"
                    disabled={loading}
                  />
                  <input
                    type="text"
                    value={journeyItem.title}
                    onChange={(e) => setJourneyItem({...journeyItem, title: e.target.value})}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Milestone Title"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={addJourneyItem}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                    disabled={loading}
                  >
                    <PlusIcon className="h-5 w-5" />
                    <span>Add Milestone</span>
                  </button>
                </div>
                
                <textarea
                  value={journeyItem.description}
                  onChange={(e) => setJourneyItem({...journeyItem, description: e.target.value})}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Description (optional)"
                  disabled={loading}
                />
              </div>

              {formData.journey.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Added Milestones ({formData.journey.length})
                  </h4>
                  {formData.journey.map((item, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <div>
                        <span className="font-medium text-gray-900 dark:text-white">{item.year}</span>
                        <span className="mx-2">•</span>
                        <span className="text-gray-700 dark:text-gray-300">{item.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeJourneyItem(index)}
                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        disabled={loading}
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Why Choose Us */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Why Choose Us</h3>
              
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={whyChooseUsItem.title}
                    onChange={(e) => setWhyChooseUsItem({...whyChooseUsItem, title: e.target.value})}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Feature Title"
                    disabled={loading}
                  />
                  <input
                    type="text"
                    value={whyChooseUsItem.icon}
                    onChange={(e) => setWhyChooseUsItem({...whyChooseUsItem, icon: e.target.value})}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Icon (emoji, e.g., ✅)"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={addWhyChooseUsItem}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                    disabled={loading}
                  >
                    <PlusIcon className="h-5 w-5" />
                    <span>Add Feature</span>
                  </button>
                </div>
                
                <textarea
                  value={whyChooseUsItem.description}
                  onChange={(e) => setWhyChooseUsItem({...whyChooseUsItem, description: e.target.value})}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Feature Description"
                  disabled={loading}
                />
              </div>

              {formData.whyChooseUs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Added Features ({formData.whyChooseUs.length})
                  </h4>
                  {formData.whyChooseUs.map((item, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <div className="flex items-center space-x-3">
                        {item.icon && <span className="text-lg">{item.icon}</span>}
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{item.title}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">{item.description}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeWhyChooseUsItem(index)}
                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        disabled={loading}
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Board of Directors */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Board of Directors</h3>
              
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={boardMember.name}
                    onChange={(e) => setBoardMember({...boardMember, name: e.target.value})}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Full Name"
                    disabled={loading}
                  />
                  <input
                    type="text"
                    value={boardMember.position}
                    onChange={(e) => setBoardMember({...boardMember, position: e.target.value})}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Position/Title"
                    disabled={loading}
                  />
                </div>
                
                <textarea
                  value={boardMember.description}
                  onChange={(e) => setBoardMember({...boardMember, description: e.target.value})}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Bio/Description"
                  disabled={loading}
                />
                
                <div className="flex items-center space-x-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Profile Image (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBoardMemberImage}
                      className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900 dark:file:text-blue-300"
                      disabled={loading}
                    />
                  </div>
                  
                  <button
                    type="button"
                    onClick={addBoardMember}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2 mt-6"
                    disabled={loading}
                  >
                    <PlusIcon className="h-5 w-5" />
                    <span>Add Board Member</span>
                  </button>
                </div>
              </div>

              {formData.boardOfDirectors.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Board Members ({formData.boardOfDirectors.length})
                  </h4>
                  {formData.boardOfDirectors.map((member, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <div className="flex items-center space-x-3">
                        {member.image ? (
                          <img
                            src={member.image}
                            alt={member.name}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                            <span className="text-white font-bold">
                              {member.name?.charAt(0) || '?'}
                            </span>
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{member.name}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">{member.position}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBoardMember(index)}
                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        disabled={loading}
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Status Toggle */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                  className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                  disabled={loading}
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Page is active (visible to users)
                </span>
              </label>
            </div>

            <div className="pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  onClose();
                }}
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
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AboutFormModal;