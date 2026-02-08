// src/components/admin/PackageFormModal.jsx (Updated)
import React, { useState, useEffect } from "react";
import { XMarkIcon, CheckIcon, PhotoIcon, TrashIcon } from "@heroicons/react/24/outline";

const PackageFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  package: pkg,
  tests,
  mode = "add",
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    originalPrice: "",
    isActive: true,
    isPopular: false,
    tests: [],
    benefits: "",
    conditions: "",
    image: "",
    profiles: "",
    testCount: "",
    parameterCount: "",
    suitableFor: "",
  });

  const [selectedTests, setSelectedTests] = useState([]);
  const [testSearch, setTestSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (pkg && mode === "edit") {
      setFormData({
        name: pkg.name || "",
        description: pkg.description || "",
        category: pkg.category || "",
        price: pkg.price || "",
        originalPrice: pkg.originalPrice || "",
        isActive: pkg.isActive ?? true,
        isPopular: pkg.isPopular ?? false,
        tests: pkg.tests || [],
        benefits: pkg.benefits ? pkg.benefits.join(", ") : "",
        conditions: pkg.conditions || "",
        image: pkg.image || "",
        profiles: pkg.profiles || "",
        testCount: pkg.testCount || "",
        parameterCount: pkg.parameterCount || "",
        suitableFor: pkg.suitableFor ? pkg.suitableFor.join(", ") : "",
      });
      setSelectedTests(pkg.tests || []);
      setImagePreview(pkg.image || "");
    } else {
      resetForm();
    }
  }, [pkg, mode]);

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "",
      price: "",
      originalPrice: "",
      isActive: true,
      isPopular: false,
      tests: [],
      benefits: "",
      conditions: "",
      image: "",
      profiles: "",
      testCount: "",
      parameterCount: "",
      suitableFor: "",
    });
    setSelectedTests([]);
    setTestSearch("");
    setImageFile(null);
    setImagePreview("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");
    setFormData({ ...formData, image: "" });
  };

  const toggleTestSelection = (test) => {
    const isSelected = selectedTests.some((t) => t._id === test._id);
    if (isSelected) {
      setSelectedTests(selectedTests.filter((t) => t._id !== test._id));
    } else {
      setSelectedTests([...selectedTests, test]);
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  // ================= VALIDATION =================
  if (!formData.name.trim()) {
    alert("Package name is required");
    return;
  }

  if (formData.price === "" || Number(formData.price) < 0) {
    alert("Valid price is required");
    return;
  }

  if (
    formData.originalPrice &&
    Number(formData.originalPrice) <= Number(formData.price)
  ) {
    alert("Original price must be greater than package price");
    return;
  }

  if (selectedTests.length === 0) {
    alert("Please select at least one test");
    return;
  }

  try {
    setLoading(true);

    // ================= FORM DATA =================
    const submitData = new FormData();

    // ---------- STRING / BOOLEAN ----------
    submitData.append("name", formData.name.trim());
    submitData.append("description", formData.description || "");
    submitData.append("category", formData.category || "");
    submitData.append("conditions", formData.conditions || "");
    submitData.append("isActive", formData.isActive);
    submitData.append("isPopular", formData.isPopular);

    // ---------- NUMBERS (APPEND ONCE) ----------
    submitData.append("price", Number(formData.price));
    submitData.append("originalPrice", Number(formData.originalPrice || 0));
    submitData.append("profiles", Number(formData.profiles || 0));
    submitData.append("testCount", Number(formData.testCount || 0));
    submitData.append("parameterCount", Number(formData.parameterCount || 0));

    // ---------- ARRAYS ----------
    submitData.append(
      "benefits",
      JSON.stringify(
        formData.benefits
          ? formData.benefits.split(",").map(b => b.trim())
          : []
      )
    );

    submitData.append(
      "suitableFor",
      JSON.stringify(
        formData.suitableFor
          ? formData.suitableFor.split(",").map(s => s.trim())
          : []
      )
    );

    // ---------- TESTS ----------
    submitData.append(
      "tests",
      JSON.stringify(
        selectedTests.map(test => ({
          test: test._id,
          quantity: 1
        }))
      )
    );

    // ---------- IMAGE ----------
    if (imageFile) {
      submitData.append("image", imageFile);
    }

    // ================= SUBMIT =================
    await onSubmit(submitData);
    onClose();

  } catch (error) {
    console.error("Form submission error:", error);
    alert("Failed to submit package");
  } finally {
    setLoading(false);
  }
};


  const filteredTests = tests.filter(
    (test) =>
      test.title?.toLowerCase().includes(testSearch.toLowerCase()) ||
      test.category?.toLowerCase().includes(testSearch.toLowerCase()),
  );

  const calculateTotalOriginalPrice = () => {
    return selectedTests.reduce((total, test) => total + (test.price || 0), 0);
  };

  const calculateSavings = () => {
    const totalOriginal = calculateTotalOriginalPrice();
    const packagePrice = parseFloat(formData.price) || 0;
    if (totalOriginal <= packagePrice) return { savings: 0, percentage: 0 };
    const savings = totalOriginal - packagePrice;
    const percentage = (savings / totalOriginal) * 100;
    return { savings, percentage: Math.round(percentage) };
  };

  if (!isOpen) return null;

  const savings = calculateSavings();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {mode === "add" ? "Add New Package" : "Edit Package"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              disabled={loading}
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Package Image
              </label>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-32 w-32 object-cover rounded-lg border border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="h-32 w-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                      <PhotoIcon className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    id="image-upload"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={loading}
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    {imagePreview ? "Change Image" : "Upload Image"}
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Recommended size: 400x300px
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter package name"
                  disabled={loading}
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category *
                </label>
                <input
                  type="text"
                  required
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Full Body, Diabetes, Cardiac, etc."
                  disabled={loading}
                />
              </div>

              {/* Suitable For */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Suitable For (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.suitableFor}
                  onChange={(e) =>
                    setFormData({ ...formData, suitableFor: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Male, Female, Senior Citizen, etc."
                  disabled={loading}
                />
              </div>

              {/* Package Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Package Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Package price in INR"
                  disabled={loading}
                />
              </div>

              {/* Original Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Original Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.originalPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, originalPrice: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Original price (if different)"
                  disabled={loading}
                />
              </div>

              {/* Profiles Count */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Number of Profiles
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.profiles}
                  onChange={(e) =>
                    setFormData({ ...formData, profiles: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., 12"
                  disabled={loading}
                />
              </div>

              {/* Test Count */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Number of Tests
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.testCount}
                  onChange={(e) =>
                    setFormData({ ...formData, testCount: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., 15"
                  disabled={loading}
                />
              </div>

              {/* Parameter Count */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Number of Parameters
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.parameterCount}
                  onChange={(e) =>
                    setFormData({ ...formData, parameterCount: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., 87"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter package description"
                disabled={loading}
              />
            </div>

            {/* Test Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Tests *
              </label>

              {/* Test Search */}
              <div className="mb-4">
                <input
                  type="text"
                  value={testSearch}
                  onChange={(e) => setTestSearch(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Search tests..."
                  disabled={loading}
                />
              </div>

              {/* Selected Tests Summary */}
              {selectedTests.length > 0 && (
                <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                      {selectedTests.length} tests selected
                    </span>
                    {savings.savings > 0 && (
                      <span className="text-sm font-bold text-green-600 dark:text-green-400">
                        Save ₹{savings.savings.toFixed(0)} ({savings.percentage}
                        %)
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-blue-600 dark:text-blue-400">
                    Total original price: ₹
                    {calculateTotalOriginalPrice().toFixed(0)}
                  </div>
                </div>
              )}

              {/* Tests List */}
              <div className="max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                {filteredTests.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                    No tests found
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredTests.map((test) => {
                      const isSelected = selectedTests.some(
                        (t) => t._id === test._id,
                      );
                      return (
                        <div
                          key={test._id}
                          className={`p-3 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${isSelected ? "bg-blue-50 dark:bg-blue-900/20" : ""}`}
                          onClick={() => toggleTestSelection(test)}
                        >
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                  {test.title}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {test.category} • ₹{test.price || 0}
                                </div>
                              </div>
                              {isSelected && (
                                <CheckIcon className="h-5 w-5 text-green-500" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Benefits */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Benefits (comma-separated)
              </label>
              <textarea
                value={formData.benefits}
                onChange={(e) =>
                  setFormData({ ...formData, benefits: e.target.value })
                }
                rows="2"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Benefit 1, Benefit 2, Benefit 3"
                disabled={loading}
              />
            </div>

            {/* Conditions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Conditions & Terms
              </label>
              <textarea
                value={formData.conditions}
                onChange={(e) =>
                  setFormData({ ...formData, conditions: e.target.value })
                }
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Terms and conditions"
                disabled={loading}
              />
            </div>

            {/* Status Checkboxes */}
            <div className="flex space-x-6">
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
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Active Package
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPopular"
                  checked={formData.isPopular}
                  onChange={(e) =>
                    setFormData({ ...formData, isPopular: e.target.checked })
                  }
                  className="h-4 w-4 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                  disabled={loading}
                />
                <label
                  htmlFor="isPopular"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Mark as Popular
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
                <span>{mode === "add" ? "Add Package" : "Update Package"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PackageFormModal;