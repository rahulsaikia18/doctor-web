// src/pages/admin/PackageManagement.jsx (Updated)
import React, { useState, useEffect, useMemo } from "react";
import { toast } from "react-hot-toast";
import {
  CubeIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  ArrowPathIcon,
  CurrencyRupeeIcon,
  TagIcon,
  StarIcon,
  PhotoIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import {
  CubeIcon as CubeIconSolid,
  StarIcon as StarIconSolid,
} from "@heroicons/react/24/solid";
import api from "../../services/api";
import ConfirmModal from "../common/ConfirmModal";
import PackageFormModal from "../common/PackageFormModal";
import StatCard from "../common/StatCard";

const PackageManagement = () => {
  const [packages, setPackages] = useState([]);
  const [filteredPackages, setFilteredPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tests, setTests] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [popularFilter, setPopularFilter] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPackages, setTotalPackages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  // Sorting
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    fetchPackages();
    fetchTests();
  }, [currentPage, sortField, sortOrder]);

  useEffect(() => {
    filterPackages();
  }, [searchTerm, categoryFilter, statusFilter, popularFilter, packages]);

  // ==================== API FUNCTIONS ====================

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/packages", {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          sortBy: sortField,
          order: sortOrder,
        },
      });

      if (response.data.success) {
        setPackages(response.data.packages || []);
        setFilteredPackages(response.data.packages || []);
        setTotalPackages(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } else {
        toast.error("Failed to fetch packages");
      }
    } catch (error) {
      console.error("Error fetching packages:", error);
      toast.error(error.response?.data?.message || "Failed to load packages");
    } finally {
      setLoading(false);
    }
  };

  const fetchTests = async () => {
    try {
      const response = await api.get("/admin/tests");
      if (response.data.success) {
        setTests(response.data.tests || []);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    }
  };

  const handleAddPackage = async (formData) => {
    try {
      const response = await api.post("/admin/packages", formData);
      if (response.data.success) {
        toast.success("Package added successfully");
        setShowAddModal(false);
        fetchPackages();
        return true;
      }
    } catch (error) {
      console.error("Error adding package:", error);
      toast.error(error.response?.data?.message || "Failed to add package");
      throw error;
    }
  };

  const handleUpdatePackage = async (packageId, formData) => {
    try {
      const response = await api.put(`/admin/packages/${packageId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (response.data.success) {
        toast.success("Package updated successfully");
        setShowEditModal(false);
        fetchPackages();
        return true;
      }
    } catch (error) {
      console.error("Error updating package:", error);
      toast.error(error.response?.data?.message || "Failed to update package");
      throw error;
    }
  };

  const handleDeletePackage = async () => {
    try {
      const response = await api.delete(
        `/admin/packages/${packageToDelete._id}`,
      );
      if (response.data.success) {
        toast.success("Package deleted successfully");
        setShowDeleteModal(false);
        setPackageToDelete(null);
        fetchPackages();
      }
    } catch (error) {
      console.error("Error deleting package:", error);
      toast.error(error.response?.data?.message || "Failed to delete package");
    }
  };

  const togglePopularStatus = async (pkg) => {
    try {
      const response = await api.put(`/admin/packages/${pkg._id}`, {
        isPopular: !pkg.isPopular,
      });
      if (response.data.success) {
        toast.success(
          `Package ${!pkg.isPopular ? "marked as popular" : "removed from popular"}`,
        );
        fetchPackages();
      }
    } catch (error) {
      console.error("Error toggling popular status:", error);
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  // ==================== UTILITY FUNCTIONS ====================

  const filterPackages = () => {
    let filtered = [...packages];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (pkg) =>
          pkg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pkg.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pkg.category?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((pkg) => pkg.category === categoryFilter);
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((pkg) =>
        statusFilter === "active" ? pkg.isActive : !pkg.isActive,
      );
    }

    // Popular filter
    if (popularFilter !== "all") {
      filtered = filtered.filter((pkg) =>
        popularFilter === "popular" ? pkg.isPopular : !pkg.isPopular,
      );
    }

    setFilteredPackages(filtered);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const handleEditClick = (pkg) => {
    setSelectedPackage(pkg);
    setShowEditModal(true);
  };

  const handleDeleteClick = (pkg) => {
    setPackageToDelete(pkg);
    setShowDeleteModal(true);
  };

  const getCategories = () => {
    const categories = new Set(packages.map((p) => p.category).filter(Boolean));
    return Array.from(categories);
  };

  const formatCurrency = (amount) => {
    if (!amount) return "₹0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (isActive) => {
    return isActive
      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
  };

  const calculateSavings = (originalPrice, packagePrice) => {
    if (!originalPrice || !packagePrice || originalPrice <= packagePrice)
      return 0;
    const savings = originalPrice - packagePrice;
    const percentage = (savings / originalPrice) * 100;
    return { savings, percentage: Math.round(percentage) };
  };

  // ==================== COMPUTED VALUES ====================

  const statCards = useMemo(
    () => [
      {
        title: "Total Packages",
        value: totalPackages,
        icon: CubeIconSolid,
        color: "bg-blue-500",
        description: "All available packages",
      },
      {
        title: "Active Packages",
        value: packages.filter((p) => p.isActive).length,
        icon: CheckCircleIcon,
        color: "bg-green-500",
        description: "Currently active",
      },
      {
        title: "Popular Packages",
        value: packages.filter((p) => p.isPopular).length,
        icon: StarIconSolid,
        color: "bg-yellow-500",
        description: "Marked as popular",
      },
      {
        title: "Avg. Price",
        value:
          packages.length > 0
            ? formatCurrency(
                packages.reduce((sum, pkg) => sum + (pkg.price || 0), 0) /
                  packages.length,
              )
            : "₹0",
        icon: CurrencyRupeeIcon,
        color: "bg-purple-500",
        description: "Average package price",
      },
    ],
    [packages, totalPackages],
  );

  const categories = useMemo(() => getCategories(), [packages]);

  // ==================== RENDER FUNCTIONS ====================

  const renderTableRow = (pkg) => {
    const savings = pkg.originalPrice
      ? calculateSavings(pkg.originalPrice, pkg.price)
      : null;

    return (
      <tr
        key={pkg._id}
        className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <td className="px-6 py-4">
          <div className="flex items-center">
            <div className="relative">
              <div
                className={`p-3 ${pkg.isActive ? "bg-blue-100 dark:bg-blue-900" : "bg-gray-100 dark:bg-gray-700"} rounded-lg`}
              >
                {pkg.image ? (
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="h-10 w-10 object-cover rounded"
                  />
                ) : (
                  <CubeIcon className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                )}
              </div>
              {pkg.isPopular && (
                <div className="absolute -top-1 -right-1">
                  <StarIcon className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                </div>
              )}
            </div>
            <div className="ml-4">
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                {pkg.name}
                {pkg.isPopular && (
                  <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                    Popular
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {pkg.category || "Uncategorized"}
              </div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="text-sm text-gray-900 dark:text-white line-clamp-2">
            {pkg.description}
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="space-y-1">
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {formatCurrency(pkg.price)}
            </div>
            {pkg.originalPrice && savings && (
              <div className="space-y-1">
                <div className="text-xs text-gray-500 dark:text-gray-400 line-through">
                  {formatCurrency(pkg.originalPrice)}
                </div>
                <div className="text-xs text-green-600 dark:text-green-400">
                  Save {formatCurrency(savings.savings)} ({savings.percentage}%)
                </div>
              </div>
            )}
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="text-sm text-gray-900 dark:text-white">
            {pkg.testCount || pkg.tests?.length || 0} tests
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span
            className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(pkg.isActive)}`}
          >
            {pkg.isActive ? "Active" : "Inactive"}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => togglePopularStatus(pkg)}
              className={`p-1 rounded transition-colors ${
                pkg.isPopular
                  ? "text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                  : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
              title={pkg.isPopular ? "Remove from popular" : "Mark as popular"}
            >
              <StarIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => handleEditClick(pkg)}
              className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
              title="Edit Package"
            >
              <PencilIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => handleDeleteClick(pkg)}
              className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              title="Delete Package"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  // ==================== FILTERS COMPONENT ====================

  const renderFilters = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search packages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          />
        </div>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
        >
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
        >
          <option value="all">All Status</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>

        {/* Popular Filter */}
        <select
          value={popularFilter}
          onChange={(e) => setPopularFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
        >
          <option value="all">All Packages</option>
          <option value="popular">Popular Only</option>
          <option value="not-popular">Not Popular</option>
        </select>
      </div>
    </div>
  );

  // ==================== MAIN RENDER ====================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Package Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage test packages and their details
          </p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center space-x-2 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            <span>Add Package</span>
          </button>
          <button
            onClick={fetchPackages}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center space-x-2 transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon
              className={`h-5 w-5 ${loading ? "animate-spin" : ""}`}
            />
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

      {/* Filters */}
      {renderFilters()}

      {/* Packages Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button
                    onClick={() => handleSort("name")}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Package Name</span>
                    {sortField === "name" &&
                      (sortOrder === "asc" ? (
                        <ChevronUpIcon className="h-4 w-4" />
                      ) : (
                        <ChevronDownIcon className="h-4 w-4" />
                      ))}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  <button
                    onClick={() => handleSort("price")}
                    className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <span>Price</span>
                    {sortField === "price" &&
                      (sortOrder === "asc" ? (
                        <ChevronUpIcon className="h-4 w-4" />
                      ) : (
                        <ChevronDownIcon className="h-4 w-4" />
                      ))}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Tests
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredPackages.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <CubeIcon className="h-12 w-12 text-gray-400 mb-3" />
                      <p className="text-gray-500 dark:text-gray-400">
                        No packages found
                      </p>
                      {searchTerm && (
                        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                          Try a different search term
                        </p>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPackages.map(renderTableRow)
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-400">
                Showing{" "}
                <span className="font-medium">
                  {(currentPage - 1) * itemsPerPage + 1}
                </span>{" "}
                to{" "}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, totalPackages)}
                </span>{" "}
                of <span className="font-medium">{totalPackages}</span> packages
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                <span className="px-3 py-1 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Package Modal */}
      <PackageFormModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddPackage}
        tests={tests}
        mode="add"
      />

      {/* Edit Package Modal */}
      <PackageFormModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={(formData) =>
          handleUpdatePackage(selectedPackage._id, formData)
        }
        package={selectedPackage}
        tests={tests}
        mode="edit"
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setPackageToDelete(null);
        }}
        onConfirm={handleDeletePackage}
        title="Delete Package"
        message={`Are you sure you want to delete "${packageToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete Package"
        confirmColor="red"
        icon={InformationCircleIcon}
      />
    </div>
  );
};

export default PackageManagement;
