// src/pages/Test.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  ChevronRight, 
  Home, 
  Shield, 
  Clock, 
  FlaskConical,
  Loader2,
  Star,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import Layout from "../../Layout/Layout";
import { testApi } from '../../services/testApi';

const Test = () => {
  const [tests, setTests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSort, setSelectedSort] = useState('popular');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Get initial filter from URL
  useEffect(() => {
    const urlFilter = searchParams.get('category') || 'all';
    const urlSearch = searchParams.get('search') || '';
    const urlSort = searchParams.get('sort') || 'popular';
    
    setFilter(urlFilter);
    setSearchTerm(urlSearch);
    setSelectedSort(urlSort);
  }, [searchParams]);

  // Fetch tests when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTests();
    }, 300); // Debounce for 300ms

    return () => clearTimeout(timer);
  }, [filter, searchTerm, selectedSort, priceRange]);

  const fetchTests = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        category: filter === 'all' ? undefined : filter,
        search: searchTerm || undefined,
        sort: selectedSort,
        page: 1,
        limit: 50
      };

      // Add price filters if provided
      if (priceRange.min) params.minPrice = priceRange.min;
      if (priceRange.max) params.maxPrice = priceRange.max;

      const response = await testApi.public.getAllTests(params);
      
      if (response.success) {
        setTests(response.tests || []);
        setCategories(response.categories || []);
        
        // Update URL with current filters
        const newParams = new URLSearchParams();
        if (filter !== 'all') newParams.set('category', filter);
        if (searchTerm) newParams.set('search', searchTerm);
        if (selectedSort !== 'popular') newParams.set('sort', selectedSort);
        setSearchParams(newParams);
      } else {
        setError('Failed to load tests. Please try again.');
      }
    } catch (err) {
      console.error('Error fetching tests:', err);
      setError('Unable to load tests. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      fetchTests();
    }
  };

  const handleCategoryClick = (categoryId) => {
    setFilter(categoryId);
    setShowFilters(false);
  };

  const handleBookNow = (test) => {
    navigate(`/tests/${test.id}/${test.slug || test.name.toLowerCase().replace(/\s+/g, '-')}`);
  };

  const handleViewDetails = (test) => {
    navigate(`/tests/${test.id}/${test.slug || test.name.toLowerCase().replace(/\s+/g, '-')}`);
  };

  const handlePriceFilterApply = () => {
    fetchTests();
    setShowFilters(false);
  };

  const handleResetFilters = () => {
    setFilter('all');
    setSearchTerm('');
    setSelectedSort('popular');
    setPriceRange({ min: '', max: '' });
    setSearchParams({});
  };

  const formatIndianRupee = (amount) => {
    if (!amount) return '₹0';
    return '₹' + amount.toLocaleString('en-IN');
  };

  const getCategoryByName = (categoryId) => {
    return categories.find(cat => cat.id === categoryId) || { name: 'All Tests', icon: '' };
  };

  const getCategoryIcon = (category) => {
    const cat = categories.find(c => c.id === category);
    return cat?.icon || 'https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/All-icon.png';
  };

  // Sort options
  const sortOptions = [
    { id: 'popular', label: 'Most Popular', icon: Star },
    { id: 'price-low', label: 'Price: Low to High', icon: null },
    { id: 'price-high', label: 'Price: High to Low', icon: null },
    { id: 'newest', label: 'Newest First', icon: null },
    { id: 'name', label: 'Name: A to Z', icon: null }
  ];

  // Loading state
  if (loading && tests.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <div className="px-4 sm:px-6 lg:px-8 xl:px-12 max-w-7xl mx-auto py-12">
            <div className="flex flex-col items-center justify-center h-96">
              <Loader2 className="h-12 w-12 text-blue-600 dark:text-blue-400 animate-spin mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Loading diagnostic tests...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Main container */}
        <div className="px-4 sm:px-6 lg:px-8 xl:px-12 max-w-7xl mx-auto">
          
          {/* Breadcrumb */}
          <nav className="py-6">
            <ol className="flex items-center space-x-2 text-sm">
              <li>
                <button 
                  onClick={() => navigate('/')}
                  className="flex items-center text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <Home className="h-4 w-4 mr-1" />
                  Home
                </button>
              </li>
              <li>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </li>
              <li className="font-medium text-gray-800 dark:text-gray-200">
                Diagnostic Tests
              </li>
            </ol>
          </nav>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Comprehensive Diagnostic Tests
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-3xl">
              Book reliable diagnostic tests from NABL accredited labs with accurate results
            </p>
          </div>

          {/* Search and Filter Bar */}
          <div className="mb-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Search Input */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search for tests, symptoms, or conditions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={handleSearch}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
                  />
                  <button
                    onClick={handleSearch}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Search
                  </button>
                </div>
              </div>

              {/* Sort Dropdown */}
              <div className="lg:w-64">
                <select
                  value={selectedSort}
                  onChange={(e) => setSelectedSort(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-900 dark:text-white"
                >
                  {sortOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter Toggle Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl flex items-center justify-center gap-2 dark:bg-gray-900 dark:text-white"
              >
                <Filter className="h-5 w-5" />
                Filters
              </button>
            </div>

            {/* Mobile Filter Panel */}
            {showFilters && (
              <div className="mt-6 p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 lg:hidden">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price Range
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      placeholder="Min ₹"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg dark:bg-gray-800 dark:text-white"
                    />
                    <input
                      type="number"
                      placeholder="Max ₹"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>
                <button
                  onClick={handlePriceFilterApply}
                  className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Apply Filters
                </button>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar - Categories & Filters */}
            <div className="lg:w-64 flex-shrink-0">
              <div className="sticky top-6">
                {/* Categories */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 mb-6">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                    <FlaskConical className="h-5 w-5" />
                    Test Categories
                  </h2>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => handleCategoryClick(category.id)}
                        className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 flex items-center gap-3 ${
                          filter === category.id
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <img 
                          src={category.icon} 
                          alt={category.name}
                          className="w-6 h-6 object-contain"
                        />
                        <span className="font-medium flex-1">{category.name}</span>
                        {category.count > 0 && (
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            filter === category.id
                              ? 'bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-300'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                          }`}>
                            {category.count}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Filter */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                    Price Range
                  </h2>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Min</label>
                        <input
                          type="number"
                          placeholder="₹0"
                          value={priceRange.min}
                          onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Max</label>
                        <input
                          type="number"
                          placeholder="₹10000"
                          value={priceRange.max}
                          onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg dark:bg-gray-800 dark:text-white"
                        />
                      </div>
                    </div>
                    <button
                      onClick={handlePriceFilterApply}
                      className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Apply Price Filter
                    </button>
                  </div>
                </div>

                {/* Active Filters */}
                {(filter !== 'all' || searchTerm || priceRange.min || priceRange.max) && (
                  <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active Filters</span>
                      <button
                        onClick={handleResetFilters}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                      >
                        Clear All
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {filter !== 'all' && (
                        <span className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm rounded-full">
                          {getCategoryByName(filter).name}
                        </span>
                      )}
                      {searchTerm && (
                        <span className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-full">
                          Search: "{searchTerm}"
                        </span>
                      )}
                      {priceRange.min && (
                        <span className="px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm rounded-full">
                          Min: ₹{priceRange.min}
                        </span>
                      )}
                      {priceRange.max && (
                        <span className="px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm rounded-full">
                          Max: ₹{priceRange.max}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Main Content - Test Grid */}
            <div className="flex-1">
              {/* Results Header */}
              <div className="mb-6 px-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">
                      Showing <span className="font-semibold text-gray-800 dark:text-white">{tests.length}</span> tests
                      {filter !== 'all' && (
                        <span> in <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {getCategoryByName(filter).name}
                        </span></span>
                      )}
                    </p>
                    {searchTerm && (
                      <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                        Search results for "{searchTerm}"
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    {loading && (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                        <span className="text-sm text-gray-500">Updating...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Error State */}
              {error && (
                <div className="mb-8 p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-red-800 dark:text-red-300 mb-1">Error Loading Tests</h3>
                      <p className="text-red-600 dark:text-red-400">{error}</p>
                      <button
                        onClick={fetchTests}
                        className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                      >
                        Try Again
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tests Grid */}
              {tests.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12">
                  {tests.map((test) => (
                    <div 
                      key={test.id} 
                      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 group"
                    >
                      {/* Test Image/Icon */}
                      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-50 to-gray-50 dark:from-gray-700 dark:to-gray-900 p-8">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-100/20 to-transparent dark:from-blue-900/10 dark:to-transparent"></div>
                        <div className="relative h-full flex items-center justify-center">
                          <img 
                            src={test.icon || getCategoryIcon(test.category)} 
                            alt={test.name}
                            className="w-24 h-24 object-contain group-hover:scale-110 transition-transform duration-300"
                            onError={(e) => {
                              e.target.src = getCategoryIcon(test.category);
                            }}
                          />
                        </div>
                        <div className="absolute top-4 right-4">
                          {test.discount > 0 ? (
                            <span className="bg-red-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                              {test.discount}% OFF
                            </span>
                          ) : test.isPopular ? (
                            <span className="bg-yellow-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              Popular
                            </span>
                          ) : null}
                        </div>
                      </div>
                      
                      {/* Test Details */}
                      <div className="p-6">
                        {/* Test Name and Category */}
                        <div className="mb-4">
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-1">
                            {test.name}
                          </h3>
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-full">
                              {test.category || 'General'}
                            </span>
                            {test.isPopular && (
                              <Star className="h-4 w-4 text-yellow-500" />
                            )}
                          </div>
                        </div>
                        
                        {/* Test Description */}
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {test.description || 'Comprehensive diagnostic test for accurate health assessment'}
                        </p>
                        
                        {/* Test Specifications */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                          <div className="flex items-center gap-2">
                            <FlaskConical className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {test.parameters || '1'} Parameters
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {test.reportTime || '24h'}
                            </span>
                          </div>
                        </div>
                        
                        {/* Price Display */}
                        <div className="mb-6">
                          <div className="flex items-baseline gap-2 mb-1">
                            {test.discount > 0 && (
                              <del className="text-gray-400 dark:text-gray-500 text-sm">
                                {formatIndianRupee(test.mrp)}
                              </del>
                            )}
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                              {formatIndianRupee(test.price)}
                            </div>
                          </div>
                          {test.discount > 0 && (
                            <div className="text-green-600 dark:text-green-400 font-semibold text-sm">
                              Save {formatIndianRupee(test.mrp - test.price)}
                            </div>
                          )}
                          <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                            Sample: {test.sampleType || 'Blood'} • Prep: {test.preparationTime || 24}h
                          </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleViewDetails(test)}
                            className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
                          >
                            View Details
                          </button>
                          <button
                            onClick={() => handleBookNow(test)}
                            className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl active:scale-[0.98]"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !loading && !error ? (
                /* Empty State */
                <div className="text-center py-16 px-4 my-8 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
                  <div className="text-gray-400 dark:text-gray-600 text-6xl mb-6">
                    <FlaskConical className="h-24 w-24 mx-auto" />
                  </div>
                  <h3 className="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    No tests found
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-lg max-w-md mx-auto mb-6">
                    {searchTerm 
                      ? `No tests found for "${searchTerm}". Try a different search term.`
                      : `No tests available in ${getCategoryByName(filter).name} category.`
                    }
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                      onClick={handleResetFilters}
                      className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold shadow-md"
                    >
                      View All Tests
                    </button>
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="px-8 py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Clear Search
                      </button>
                    )}
                  </div>
                </div>
              ) : null}

              {/* Loading more indicator */}
              {loading && tests.length > 0 && (
                <div className="flex justify-center py-8">
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-6 w-6 text-blue-600 dark:text-blue-400 animate-spin" />
                    <span className="text-gray-600 dark:text-gray-400">Loading more tests...</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quality Assurance Banner */}
          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-6">
                Why Choose Our Diagnostic Services?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-4">
                    <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h4 className="font-semibold text-gray-800 dark:text-white mb-2">NABL Accredited Labs</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Highest quality standards and accuracy</p>
                </div>
                <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-4">
                    <Clock className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <h4 className="font-semibold text-gray-800 dark:text-white mb-2">Same Day Reports</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Quick results for timely treatment</p>
                </div>
                <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mb-4">
                    <Home className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h4 className="font-semibold text-gray-800 dark:text-white mb-2">Home Sample Collection</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Convenient testing at your doorstep</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Test;