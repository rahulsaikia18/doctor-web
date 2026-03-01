import React, { useState, useEffect, useCallback } from 'react';
import Layout from "../../Layout/Layout";
import { useSelector } from 'react-redux';
import api from '../../services/api';
import {
  StarIcon,
  StarIcon as StarIconSolid,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  LanguageIcon,
  MapPinIcon,
  CurrencyRupeeIcon,
  FunnelIcon,
  ArrowsUpDownIcon,
  MagnifyingGlassIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { AppUrl } from '../../lib/AppUrl';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specializations, setSpecializations] = useState(["All Doctors"]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState("All Doctors");
  const [selectedState, setSelectedState] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [sortBy, setSortBy] = useState("rating");
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const itemsPerPage = 12;

  const fetchDoctors = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        specialization: selectedSpecialization !== "All Doctors" ? selectedSpecialization : undefined,
        state: selectedState !== "all" ? selectedState : undefined,
        city: selectedCity !== "all" ? selectedCity : undefined,
        sortBy: sortBy
      };

      const response = await api.get('/doctors', { params });
      
      if (response.data.success) {
        setDoctors(response.data.doctors || []);
        setFilteredDoctors(response.data.doctors || []);
        setTotalDoctors(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } else {
        console.error('Failed to fetch doctors');
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, selectedSpecialization, selectedState, selectedCity, sortBy]);

  const fetchSpecializations = async () => {
    try {
      const response = await api.get('/doctors');
      if (response.data.success) {
        const docs = response.data.doctors || [];
        const uniqueSpecs = [...new Set(docs.map(d => d.specialization).filter(Boolean))];
        setSpecializations(["All Doctors", ...uniqueSpecs]);
      }
    } catch (error) {
      console.error('Error fetching specializations:', error);
    }
  };

  const fetchStates = async () => {
    try {
      const response = await api.get('/states');
      if (response.data.success) {
        setStates(response.data.states || []);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
    }
  };

  const fetchCities = async () => {
    if (selectedState !== 'all') {
      try {
        const response = await api.get(`/cities/${selectedState}`);
        if (response.data.success) {
          setCities(response.data.cities || []);
        }
      } catch (error) {
        console.error('Error fetching cities:', error);
      }
    } else {
      setCities([]);
    }
  };

  useEffect(() => {
    fetchDoctors();
    fetchSpecializations();
    fetchStates();
  }, []);

  useEffect(() => {
    fetchCities();
  }, [selectedState]);

  useEffect(() => {
    // Apply client-side filters
    let filtered = [...doctors];
    
    if (showOnlineOnly) {
      filtered = filtered.filter(doctor => doctor.onlineAvailable);
    }
    
    if (showAvailableOnly) {
      filtered = filtered.filter(doctor => doctor.isAvailable);
    }
    
    setFilteredDoctors(filtered);
  }, [showOnlineOnly, showAvailableOnly, doctors]);

  const handleBookAppointment = (doctor) => {
    alert(`Booking appointment with ${doctor.name}`);
    // Implement booking logic here - redirect to appointment booking page
    // window.location.href = `/book-appointment/${doctor._id}`;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchDoctors();
  };

  const handleFilterChange = () => {
    setCurrentPage(1);
    fetchDoctors();
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderStars = (rating) => {
    if (!rating) rating = 0;
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<StarIconSolid key={i} className="h-4 w-4 text-yellow-500" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<StarIcon key={i} className="h-4 w-4 text-yellow-500" />);
      } else {
        stars.push(<StarIcon key={i} className="h-4 w-4 text-gray-300" />);
      }
    }
    
    return stars;
  };

  const formatCurrency = (amount) => {
    if (!amount) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading && currentPage === 1) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Find & Consult with Doctors</h1>
        <p className="text-gray-600">Book appointments with certified doctors</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <form onSubmit={handleSearch} className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search doctors by name, specialization, or languages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Specialization Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <FunnelIcon className="h-4 w-4 inline mr-1" />
              Specialization
            </label>
            <div className="flex overflow-x-auto pb-2 space-x-2 scrollbar-hide">
              {specializations.map((spec) => (
                <button
                  key={spec}
                  onClick={() => {
                    setSelectedSpecialization(spec);
                    handleFilterChange();
                  }}
                  className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
                    selectedSpecialization === spec
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          {/* State and City Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPinIcon className="h-4 w-4 inline mr-1" />
                State
              </label>
              <select
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setSelectedCity('all');
                  handleFilterChange();
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All States</option>
                {states.map(state => (
                  <option key={state._id} value={state._id}>{state.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPinIcon className="h-4 w-4 inline mr-1" />
                City
              </label>
              <select
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  handleFilterChange();
                }}
                disabled={!selectedState || selectedState === 'all'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="all">All Cities</option>
                {cities.map(city => (
                  <option key={city._id} value={city._id}>{city.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-6 border-t border-gray-200">
          <div className="flex flex-wrap gap-4">
            {/* Online Only Toggle */}
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={showOnlineOnly}
                  onChange={(e) => setShowOnlineOnly(e.target.checked)}
                  className="sr-only"
                />
                <div className={`block w-12 h-6 rounded-full transition-colors ${
                  showOnlineOnly ? 'bg-green-500' : 'bg-gray-300'
                }`}></div>
                <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${
                  showOnlineOnly ? 'transform translate-x-6' : ''
                }`}></div>
              </div>
              <span className="ml-3 text-sm font-medium text-gray-700">
                <CheckCircleIcon className="h-4 w-4 inline mr-1" />
                Online Consultation
              </span>
            </label>

            {/* Available Only Toggle */}
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={showAvailableOnly}
                  onChange={(e) => setShowAvailableOnly(e.target.checked)}
                  className="sr-only"
                />
                <div className={`block w-12 h-6 rounded-full transition-colors ${
                  showAvailableOnly ? 'bg-green-500' : 'bg-gray-300'
                }`}></div>
                <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${
                  showAvailableOnly ? 'transform translate-x-6' : ''
                }`}></div>
              </div>
              <span className="ml-3 text-sm font-medium text-gray-700">
                <CheckCircleIcon className="h-4 w-4 inline mr-1" />
                Available Now
              </span>
            </label>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center">
            <ArrowsUpDownIcon className="h-4 w-4 text-gray-500 mr-2" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                handleFilterChange();
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="rating">Highest Rated</option>
              <option value="experience">Most Experience</option>
              <option value="fee-low">Fee: Low to High</option>
              <option value="fee-high">Fee: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6 flex justify-between items-center">
        <p className="text-gray-600">
          Showing {filteredDoctors.length} of {totalDoctors} doctors
        </p>
        {loading && (
          <div className="flex items-center text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
            Loading...
          </div>
        )}
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm">
          <div className="text-gray-400 mb-4">
            <UserIcon className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No doctors found</h3>
          <p className="text-gray-500 mb-4">Try changing your search or filters</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedSpecialization('All Doctors');
              setSelectedState('all');
              setSelectedCity('all');
              setShowOnlineOnly(false);
              setShowAvailableOnly(false);
              handleFilterChange();
            }}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor._id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-blue-200"
              >
                {/* Doctor Header */}
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Doctor Image */}
                    <div className="relative flex-shrink-0">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-r from-blue-100 to-purple-100">
                        {doctor.image ? (
                          <img
                            src={`${AppUrl}${doctor.image}`}
                            alt={doctor.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.parentElement.innerHTML = `
                                <div class="h-full w-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                                  <svg class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                </div>
                              `;
                            }}
                          />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                            <UserIcon className="h-8 w-8 text-white" />
                          </div>
                        )}
                      </div>
                      {doctor.isVerified && (
                        <div className="absolute -bottom-1 -right-1 bg-green-500 text-white p-1 rounded-full">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Doctor Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-gray-800 truncate">{doctor.name}</h3>
                      <p className="text-blue-600 font-medium">{doctor.specialization}</p>
                      
                      {/* Rating and Experience */}
                      <div className="flex items-center mt-2 space-x-4">
                        <div className="flex items-center">
                          <span className="text-yellow-500 mr-1 flex items-center">
                            {renderStars(doctor.rating || 0)}
                          </span>
                          <span className="font-semibold ml-1">{doctor.rating?.toFixed(1) || '0.0'}</span>
                          <span className="text-gray-500 text-sm ml-1">({doctor.reviews || 0})</span>
                        </div>
                        <span className="text-gray-300">|</span>
                        <div className="flex items-center">
                          <ClockIcon className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-gray-600 text-sm">{doctor.experience || 0} years</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Languages */}
                  {doctor.languages && doctor.languages.length > 0 && (
                    <div className="mt-4">
                      <div className="flex items-center mb-2">
                        <LanguageIcon className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-xs text-gray-500">Languages</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {doctor.languages.slice(0, 3).map((lang, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium"
                          >
                            {lang}
                          </span>
                        ))}
                        {doctor.languages.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs">
                            +{doctor.languages.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Status Badges */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {doctor.isAvailable && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-green-100 text-green-800 font-medium">
                        <CheckCircleIcon className="h-3 w-3 mr-1" />
                        Available
                      </span>
                    )}
                    {!doctor.isAvailable && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-red-100 text-red-800 font-medium">
                        <XCircleIcon className="h-3 w-3 mr-1" />
                        Unavailable
                      </span>
                    )}
                    {doctor.onlineAvailable && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-blue-100 text-blue-800 font-medium">
                        <CheckCircleIcon className="h-3 w-3 mr-1" />
                        Online
                      </span>
                    )}
                    {doctor.isPopular && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800 font-medium">
                        <StarIconSolid className="h-3 w-3 mr-1" />
                        Popular
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer with Fee and Action */}
                <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600">Consultation Fee</div>
                      <div className="text-xl font-bold text-gray-800 flex items-center">
                        <CurrencyRupeeIcon className="h-5 w-5" />
                        {doctor.consultationFee || 'NA'}
                      </div>
                    </div>
                    <button
                      onClick={() => handleBookAppointment(doctor)}
                      disabled={!doctor.isAvailable}
                      className={`px-5 py-2 rounded-lg font-medium transition-colors ${
                        doctor.isAvailable
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {doctor.isAvailable ? 'Book Now' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-4 py-2 rounded-lg ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

export default Doctors;