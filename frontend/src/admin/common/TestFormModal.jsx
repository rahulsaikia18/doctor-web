// src/components/common/TestFormModal.jsx
import React, { useState, useEffect } from "react";
import {
  XMarkIcon,
  PhotoIcon,
  InformationCircleIcon,
  QuestionMarkCircleIcon,
  BeakerIcon,
} from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";
import { AppUrl } from '../../lib/AppUrl';
import api from '../../services/api';

const TestFormModal = ({ isOpen, onClose, onSubmit, test, mode = "add" }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    price: "",
    discountedPrice: "",
    preparationTime: 24,
    sampleType: "Blood",
    reportTime: "24 hours",
    isActive: true,
    isPopular: false,
    inclusions: "",
    exclusions: "",
    instructions: "",
    numberOfParameters: "",
    parameters: "[]",
    organs: [],
    // image: null,
  });

  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [allOrgans, setAllOrgans] = useState([]);

  useEffect(() => {
    api.get('/admin/organs').then(r => {
      if (r.data.success) setAllOrgans(r.data.organs.filter(o => o.isActive));
    }).catch(() => {});
  }, []);

  const toggleOrgan = (organId) => {
    setFormData(prev => ({
      ...prev,
      organs: prev.organs.includes(organId)
        ? prev.organs.filter(id => id !== organId)
        : [...prev.organs, organId]
    }));
  };

  // Common categories for suggestions
  const commonCategories = [
    "Blood Test",
    "Thyroid Test",
    "Liver Function",
    "Kidney Function",
    "Diabetes Screening",
    "Heart Health",
    "Vitamin Test",
    "Hormone Test",
    "Cancer Screening",
    "Allergy Test",
    "STD Test",
    "Genetic Test",
  ];

  // Common sample types
  const sampleTypes = [
    "Blood",
    "Urine",
    "Saliva",
    "Stool",
    "Sputum",
    "Semen",
    "Swab",
    "Tissue",
    "Other",
  ];

  // Report times
  const reportTimes = [
    "Same day",
    "24 hours",
    "48 hours",
    "3 days",
    "5 days",
    "7 days",
    "10 days",
    "Custom",
  ];

  useEffect(() => {
    if (test && mode === "edit") {
      const parameters = test.parameters
        ? JSON.stringify(test.parameters, null, 2)
        : "[]";

      setFormData({
        title: test.title || "",
        description: test.description || "",
        category: test.category || "",
        price: test.price?.toString() || "",
        discountedPrice: test.discountedPrice?.toString() || "",
        preparationTime: test.preparationTime || 24,
        sampleType: test.sampleType || "Blood",
        reportTime: test.reportTime || "24 hours",
        isActive: test.isActive ?? true,
        isPopular: test.isPopular ?? false,
        inclusions: test.inclusions || "",
        exclusions: test.exclusions || "",
        instructions: test.instructions || "",
        numberOfParameters: test.numberOfParameters?.toString() || "",
        parameters: parameters,
        organs: test.organs?.map(o => o._id || o) || [],
        image: null,
      });

      if (test.image) {
        const imageUrl = test.image.startsWith("http")
          ? test.image
          : `${AppUrl}${test.image}`;
        setPreviewImage(imageUrl);
      } else {
        setPreviewImage(null);
      }
    } else {
      resetForm();
    }
  }, [test, mode]);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      price: "",
      discountedPrice: "",
      preparationTime: 24,
      sampleType: "Blood",
      reportTime: "24 hours",
      isActive: true,
      isPopular: false,
      inclusions: "",
      exclusions: "",
      instructions: "",
      numberOfParameters: "",
      parameters: "[]",
      organs: [],
      image: null,
    });
    setPreviewImage(null);
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Test title is required";
    } else if (formData.title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }

    if (
      !formData.price ||
      isNaN(formData.price) ||
      parseFloat(formData.price) <= 0
    ) {
      newErrors.price = "Valid price is required";
    }

    if (
      formData.discountedPrice &&
      (isNaN(formData.discountedPrice) ||
        parseFloat(formData.discountedPrice) >= parseFloat(formData.price))
    ) {
      newErrors.discountedPrice =
        "Discounted price must be less than regular price";
    }

    if (
      !formData.preparationTime ||
      isNaN(formData.preparationTime) ||
      parseInt(formData.preparationTime) < 0
    ) {
      newErrors.preparationTime = "Valid preparation time is required";
    }

    if (formData.parameters) {
      try {
        JSON.parse(formData.parameters);
      } catch (error) {
        newErrors.parameters = "Invalid JSON format for parameters";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
      ];
      if (!validTypes.includes(file.type)) {
        setErrors({
          ...errors,
          image: "Invalid file type. Please upload JPG, PNG, or WebP image.",
        });
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({
          ...errors,
          image: "File size too large. Maximum size is 5MB.",
        });
        return;
      }

      setFormData({ ...formData, image: file });
      setErrors({ ...errors, image: null });

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setFormData({ ...formData, image: "" });
    setPreviewImage(null);
    setErrors({ ...errors, image: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      setLoading(true);

      // Create FormData for file upload
      const formDataToSend = new FormData();

      // Append all fields
      Object.keys(formData).forEach((key) => {
        if (key === "image") {
          // Only handle image if it's a File (new upload) or explicitly set to empty string (removed)
          if (formData.image instanceof File) {
            formDataToSend.append(key, formData.image);
          } else if (formData.image === "" && mode === "edit") {
            // Image removed during edit
            formDataToSend.append(key, "");
          }
          // If image is undefined/null/empty object, don't append anything
        } else if (key === "organs") {
          formDataToSend.append(key, JSON.stringify(formData.organs || []));
        } else if (key === "parameters" && formData[key]) {
          try {
            const parsedParams = JSON.parse(formData[key]);
            formDataToSend.append(key, JSON.stringify(parsedParams));
          } catch {
            formDataToSend.append(key, "[]");
          }
        } else if (formData[key] !== null && formData[key] !== undefined) {
          formDataToSend.append(key, formData[key]);
        }
      });

      await onSubmit(formDataToSend);
      // Add this at the beginning of handleSubmit:
      console.log("🚀 formData before submit:", formData);
      console.log("🚀 formData.image type:", typeof formData.image);
      console.log("🚀 formData.image value:", formData.image);
      onClose();
    } catch (error) {
      console.error("Form submission error:", error);
      // Error handling is done in parent component
    } finally {
      setLoading(false);
    }
  };

  const handleAddParameter = () => {
    try {
      const params = formData.parameters ? JSON.parse(formData.parameters) : [];
      const newParam = {
        name: "New Parameter",
        normalRange: "Normal Range",
        unit: "Unit",
        method: "Method",
      };

      const newParams = [...params, newParam];
      setFormData({
        ...formData,
        parameters: JSON.stringify(newParams, null, 2),
        numberOfParameters: newParams.length.toString(),
      });
    } catch (error) {
      console.error("Error adding parameter:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white  rounded-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white  z-10 border-b border-gray-200 ">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 ">
                  {mode === "add" ? "Add New Test" : "Edit Test"}
                </h2>
                <p className="text-sm text-gray-600  mt-1">
                  {mode === "add"
                    ? "Add a new diagnostic test to the system"
                    : "Update test details"}
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600  transition-colors"
                disabled={loading}
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information Section */}
          <div className="bg-gray-50  rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900  mb-4 flex items-center gap-2">
              <BeakerIcon className="h-5 w-5" />
              Basic Information
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Image & Title */}
              <div className="space-y-6">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700  mb-2">
                    Test Image
                  </label>
                  <div className="mt-1">
                    <div className="relative group">
                      <div
                        className={`w-48 h-48 mx-auto rounded-xl border-2 border-dashed flex flex-col items-center justify-center transition-all ${
                          errors.image
                            ? "border-red-300 bg-red-50 /20"
                            : previewImage
                              ? "border-transparent"
                              : "border-gray-300  hover:border-blue-500 bg-gray-50 "
                        }`}
                      >
                        {previewImage ? (
                          <>
                            <img
                              src={previewImage}
                              alt="Preview"
                              className="w-full h-full object-cover rounded-xl"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100">
                              <span className="text-white text-sm font-medium">
                                Change Image
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <PhotoIcon className="h-12 w-12 text-gray-400 mb-3" />
                            <span className="text-sm text-gray-500">
                              Click to upload image
                            </span>
                            <span className="text-xs text-gray-400 mt-1">
                              PNG, JPG, WebP up to 5MB
                            </span>
                          </>
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={loading}
                      />
                    </div>
                    {errors.image && (
                      <p className="mt-2 text-sm text-red-600">
                        {errors.image}
                      </p>
                    )}
                    {previewImage && (
                      <div className="mt-3 flex justify-center gap-3">
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                          disabled={loading}
                        >
                          Remove Image
                        </button>
                        <label className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors cursor-pointer">
                          Change Image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                            disabled={loading}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700  mb-2">
                    Test Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      setErrors({ ...errors, title: null });
                    }}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500   ${
                      errors.title
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                        : "border-gray-300 "
                    }`}
                    placeholder="Complete Blood Count (CBC)"
                    disabled={loading}
                  />
                  {errors.title && (
                    <p className="mt-2 text-sm text-red-600">{errors.title}</p>
                  )}
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700  mb-2">
                    Category *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      list="categories"
                      value={formData.category}
                      onChange={(e) => {
                        setFormData({ ...formData, category: e.target.value });
                        setErrors({ ...errors, category: null });
                      }}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500   ${
                        errors.category
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 "
                      }`}
                      placeholder="Blood Test, Thyroid Test, etc."
                      disabled={loading}
                    />
                    <datalist id="categories">
                      {commonCategories.map((cat, index) => (
                        <option key={index} value={cat} />
                      ))}
                    </datalist>
                  </div>
                  {errors.category && (
                    <p className="mt-2 text-sm text-red-600">
                      {errors.category}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {commonCategories.slice(0, 6).map((cat, index) => (
                      <button
                        type="button"
                        key={index}
                        onClick={() => {
                          setFormData({ ...formData, category: cat });
                          setErrors({ ...errors, category: null });
                        }}
                        className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200   text-gray-700  rounded transition-colors"
                        disabled={loading}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column - Pricing & Details */}
              <div className="space-y-6">
                {/* Price Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700  mb-2">
                      Price (₹) *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500">₹</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => {
                          setFormData({ ...formData, price: e.target.value });
                          setErrors({ ...errors, price: null });
                        }}
                        className={`pl-10 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500   ${
                          errors.price
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                            : "border-gray-300 "
                        }`}
                        placeholder="0.00"
                        disabled={loading}
                      />
                    </div>
                    {errors.price && (
                      <p className="mt-2 text-sm text-red-600">
                        {errors.price}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700  mb-2">
                      Discounted Price (₹)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500">₹</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.discountedPrice}
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            discountedPrice: e.target.value,
                          });
                          setErrors({ ...errors, discountedPrice: null });
                        }}
                        className={`pl-10 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500   ${
                          errors.discountedPrice
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                            : "border-gray-300 "
                        }`}
                        placeholder="0.00 (optional)"
                        disabled={loading}
                      />
                    </div>
                    {errors.discountedPrice && (
                      <p className="mt-2 text-sm text-red-600">
                        {errors.discountedPrice}
                      </p>
                    )}
                    {formData.price &&
                      formData.discountedPrice &&
                      parseFloat(formData.discountedPrice) <
                        parseFloat(formData.price) && (
                        <p className="mt-2 text-sm text-green-600">
                          Discount:{" "}
                          {Math.round(
                            ((parseFloat(formData.price) -
                              parseFloat(formData.discountedPrice)) /
                              parseFloat(formData.price)) *
                              100,
                          )}
                          %
                        </p>
                      )}
                  </div>
                </div>

                {/* Preparation Time & Sample Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700  mb-2">
                      Preparation Time (hours) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formData.preparationTime}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          preparationTime: e.target.value,
                        });
                        setErrors({ ...errors, preparationTime: null });
                      }}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500   ${
                        errors.preparationTime
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 "
                      }`}
                      placeholder="24"
                      disabled={loading}
                    />
                    {errors.preparationTime && (
                      <p className="mt-2 text-sm text-red-600">
                        {errors.preparationTime}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700  mb-2">
                      Sample Type
                    </label>
                    <select
                      value={formData.sampleType}
                      onChange={(e) =>
                        setFormData({ ...formData, sampleType: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300  rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500  "
                      disabled={loading}
                    >
                      {sampleTypes.map((type, index) => (
                        <option key={index} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Report Time & Number of Parameters */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700  mb-2">
                      Report Time
                    </label>
                    <select
                      value={formData.reportTime}
                      onChange={(e) =>
                        setFormData({ ...formData, reportTime: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300  rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500  "
                      disabled={loading}
                    >
                      {reportTimes.map((time, index) => (
                        <option key={index} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700  mb-2">
                      Number of Parameters
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.numberOfParameters}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          numberOfParameters: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300  rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500  "
                      placeholder="Number of test parameters"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Status Checkboxes */}
                <div className="flex flex-wrap gap-6">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({ ...formData, isActive: e.target.checked })
                      }
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      disabled={loading}
                    />
                    <label
                      htmlFor="isActive"
                      className="ml-2 text-sm text-gray-700 "
                    >
                      Active Test
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isPopular"
                      checked={formData.isPopular}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isPopular: e.target.checked,
                        })
                      }
                      className="h-4 w-4 text-yellow-500 border-gray-300 rounded focus:ring-yellow-500"
                      disabled={loading}
                    />
                    <label
                      htmlFor="isPopular"
                      className="ml-2 text-sm text-gray-700  flex items-center gap-1"
                    >
                      <StarIcon className="h-4 w-4" />
                      Mark as Popular
                    </label>
                  </div>
                </div>
                </div>
              </div>
            </div>

          {/* Body Organs Section */}
          {allOrgans.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Body Organs</h3>
              <p className="text-sm text-gray-500 mb-3">Select which organs this test relates to</p>
              <div className="flex flex-wrap gap-2">
                {allOrgans.map(organ => (
                  <button
                    key={organ._id}
                    type="button"
                    onClick={() => toggleOrgan(organ._id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                      formData.organs.includes(organ._id)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300'
                    }`}
                  >
                    {organ.image && <img src={`${AppUrl}/uploads/${organ.image}`} alt={organ.name} className="h-5 w-5 rounded object-cover" />}
                    {organ.name}
                    {formData.organs.includes(organ._id) && <span className="text-blue-500 text-xs">✓</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description Section */}
          <div className="bg-gray-50  rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900  mb-4">
              Description
            </h3>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows="4"
              className="w-full px-3 py-2 border border-gray-300  rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500  "
              placeholder="Describe the test, its purpose, and benefits..."
              disabled={loading}
            />
            <p className="mt-2 text-sm text-gray-500">
              Write a clear description that helps patients understand the test.
            </p>
          </div>

          {/* Parameters Section */}
          <div className="bg-gray-50  rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 ">
                Test Parameters
              </h3>
              <button
                type="button"
                onClick={handleAddParameter}
                className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                disabled={loading}
              >
                Add Parameter
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700  mb-2">
                Parameters JSON
              </label>
              <textarea
                value={formData.parameters}
                onChange={(e) => {
                  setFormData({ ...formData, parameters: e.target.value });
                  setErrors({ ...errors, parameters: null });
                }}
                rows="8"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500   font-mono text-sm ${
                  errors.parameters
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-300 "
                }`}
                placeholder='[
  {
    "name": "Parameter Name",
    "normalRange": "Normal Range",
    "unit": "Unit",
    "method": "Method Used"
  }
]'
                disabled={loading}
              />
              {errors.parameters && (
                <p className="mt-2 text-sm text-red-600">{errors.parameters}</p>
              )}
              <p className="mt-2 text-sm text-gray-500">
                Enter test parameters in JSON format. Each parameter should have
                name, normalRange, unit, and method.
              </p>
            </div>
          </div>

          {/* Additional Information Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Inclusions */}
            <div className="bg-gray-50  rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900  mb-4 flex items-center gap-2">
                <InformationCircleIcon className="h-5 w-5" />
                Inclusions
              </h3>
              <textarea
                value={formData.inclusions}
                onChange={(e) =>
                  setFormData({ ...formData, inclusions: e.target.value })
                }
                rows="4"
                className="w-full px-3 py-2 border border-gray-300  rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500  "
                placeholder="Item 1, Item 2, Item 3"
                disabled={loading}
              />
              <p className="mt-2 text-sm text-gray-500">
                Comma-separated list of what's included in the test.
              </p>
            </div>

            {/* Exclusions */}
            <div className="bg-gray-50  rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900  mb-4 flex items-center gap-2">
                <InformationCircleIcon className="h-5 w-5" />
                Exclusions
              </h3>
              <textarea
                value={formData.exclusions}
                onChange={(e) =>
                  setFormData({ ...formData, exclusions: e.target.value })
                }
                rows="4"
                className="w-full px-3 py-2 border border-gray-300  rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500  "
                placeholder="Item 1, Item 2, Item 3"
                disabled={loading}
              />
              <p className="mt-2 text-sm text-gray-500">
                Comma-separated list of what's NOT included in the test.
              </p>
            </div>

            {/* Instructions */}
            <div className="bg-gray-50  rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900  mb-4 flex items-center gap-2">
                <QuestionMarkCircleIcon className="h-5 w-5" />
                Patient Instructions
              </h3>
              <textarea
                value={formData.instructions}
                onChange={(e) =>
                  setFormData({ ...formData, instructions: e.target.value })
                }
                rows="4"
                className="w-full px-3 py-2 border border-gray-300  rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500  "
                placeholder="Instruction 1
Instruction 2
Instruction 3"
                disabled={loading}
              />
              <p className="mt-2 text-sm text-gray-500">
                One instruction per line. Press Enter for new line.
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-6 border-t border-gray-200  flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-gray-300  rounded-lg hover:bg-gray-50  disabled:opacity-50 transition-colors font-medium"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 transition-colors flex items-center space-x-2"
              disabled={loading}
            >
              {loading && (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              )}
              <span>{mode === "add" ? "Add Test" : "Update Test"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TestFormModal;
