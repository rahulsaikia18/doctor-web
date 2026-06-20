import React, { useState, useEffect, useCallback } from 'react';
import Layout from "../../Layout/Layout";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import api from '../../services/api';
import { AppUrl } from '../../lib/AppUrl';
import { addToCart } from '../../redux/slices/cartSlice';
import { openAuthModal } from '../../redux/slices/authSlice';
import toast from 'react-hot-toast';
import {
  Search, Star, Clock, MapPin, Filter, ChevronDown,
  CheckCircle, XCircle, ShoppingCart, Home, ChevronRight,
  Stethoscope, User, Loader2, AlertCircle, Shield,
  Phone, Video, Award, Users, CheckCircle2
} from 'lucide-react';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [specializations, setSpecializations] = useState(['All Doctors']);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [addedIds, setAddedIds] = useState(new Set());

  // Filters
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';

  const [selectedSpecialization, setSelectedSpecialization] = useState('All Doctors');
  const [selectedState, setSelectedState] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [searchQuery, setSearchQuery] = useState(urlSearch);

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const itemsPerPage = 12;

  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const cartItems = useSelector(s => s.cart.items);
  const navigate = useNavigate();

  const handleBookNow = (doctor) => {
    if (!isAuthenticated) {
      dispatch(openAuthModal());
      return;
    }
    // Add to cart and redirect to checkout
    handleAddToCart(doctor);
    navigate('/cart');
  };

  const fetchDoctors = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const params = {
        page: currentPage, limit: itemsPerPage,
        specialization: selectedSpecialization !== 'All Doctors' ? selectedSpecialization : undefined,
        state: selectedState !== 'all' ? selectedState : undefined,
        city: selectedCity !== 'all' ? selectedCity : undefined,
        search: searchQuery || undefined,
        sortBy,
      };
      const response = await api.get('/public/doctors', { params });
      if (response.data.success) {
        setDoctors(response.data.doctors || []);
        setFilteredDoctors(response.data.doctors || []);
        setTotalDoctors(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } else { setError('Failed to fetch doctors'); }
    } catch { setError('Unable to load doctors. Please try again.'); }
    finally { setLoading(false); }
  }, [currentPage, selectedSpecialization, selectedState, selectedCity, sortBy, searchQuery]);

  const fetchFilterOptions = async () => {
    try {
      const response = await api.get('/public/doctors', { params: { limit: 1000 } });
      if (response.data.success) {
        const docs = response.data.doctors || [];
        
        const uniqueSpecs = [...new Set(docs.map(d => d.specialization).filter(Boolean))];
        setSpecializations(['All Doctors', ...uniqueSpecs]);
        
        const stateMap = new Map();
        docs.forEach(d => {
          if (d.state && d.state._id) {
            if (!stateMap.has(d.state._id)) {
              stateMap.set(d.state._id, { _id: d.state._id, name: d.state.name, cities: new Set() });
            }
            const stateEntry = stateMap.get(d.state._id);
            if (d.cities && Array.isArray(d.cities)) {
              d.cities.forEach(c => stateEntry.cities.add(c));
            }
          }
        });
        
        const extractedStates = Array.from(stateMap.values()).map(s => ({
          _id: s._id,
          name: s.name,
          cities: Array.from(s.cities).map(c => ({ _id: c, name: c }))
        }));
        setStates(extractedStates);
      }
    } catch {}
  };

  useEffect(() => { fetchFilterOptions(); }, []);
  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);
  useEffect(() => {
    if (selectedState !== 'all') {
      const stateObj = states.find(s => s._id === selectedState);
      setCities(stateObj ? stateObj.cities : []);
    } else {
      setCities([]);
    }
  }, [selectedState, states]);
  useEffect(() => {
    let filtered = [...doctors];
    if (showOnlineOnly) filtered = filtered.filter(d => d.onlineAvailable);
    if (showAvailableOnly) filtered = filtered.filter(d => d.isAvailable);
    setFilteredDoctors(filtered);
  }, [showOnlineOnly, showAvailableOnly, doctors]);

  const handleAddToCart = (doctor) => {
    if (!isAuthenticated) { dispatch(openAuthModal()); toast.error('Please sign in to add to cart'); return; }
    const id = doctor._id;
    dispatch(addToCart({
      id, type: 'doctor',
      name: `Consultation - ${doctor.name}`,
      price: doctor.consultationFee || 0,
      image: doctor.image ? `${AppUrl}${doctor.image}` : null,
    }));
    setAddedIds(prev => new Set(prev).add(id));
    toast.success(`${doctor.name} added to cart!`);
    setTimeout(() => setAddedIds(prev => { const n = new Set(prev); n.delete(id); return n; }), 2000);
  };

  const isInCart = (id) => cartItems.some(i => i.id === id && i.type === 'doctor');

  const renderStars = (rating = 0) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`h-3.5 w-3.5 ${i < Math.floor(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
    ));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50">

        {/* Hero Banner */}
        <div className="bg-white pt-10 pb-16 border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#00008B] mb-4">
              Our Doctors
            </h1>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

          {/* Filters Panel */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Specialization Pills */}
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  <Filter className="h-3.5 w-3.5 inline mr-1" /> Specialization
                </label>
                <div className="flex flex-wrap gap-2">
                  {specializations.map(spec => (
                    <button
                      key={spec}
                      onClick={() => { setSelectedSpecialization(spec); setCurrentPage(1); }}
                      className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                        selectedSpecialization === spec
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-105'
                          : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-700 border border-gray-200'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort + Location */}
              <div className="flex flex-col gap-3 min-w-56">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={e => { setSortBy(e.target.value); setCurrentPage(1); }}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-gray-50"
                  >
                    <option value="rating">Highest Rated</option>
                    <option value="experience">Most Experienced</option>
                    <option value="fee-low">Fee: Low to High</option>
                    <option value="fee-high">Fee: High to Low</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">State</label>
                    <select
                      value={selectedState}
                      onChange={e => { setSelectedState(e.target.value); setSelectedCity('all'); }}
                      className="w-full px-2 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-gray-50"
                    >
                      <option value="all">All States</option>
                      {states.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">City</label>
                    <select
                      value={selectedCity}
                      onChange={e => setSelectedCity(e.target.value)}
                      disabled={selectedState === 'all'}
                      className="w-full px-2 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-gray-50 disabled:opacity-50"
                    >
                      <option value="all">All Cities</option>
                      {cities.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Toggle Filters */}
            <div className="flex flex-wrap items-center gap-4 mt-5 pt-5 border-t border-gray-100">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div
                  onClick={() => setShowOnlineOnly(!showOnlineOnly)}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${showOnlineOnly ? 'bg-blue-600' : 'bg-gray-200'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${showOnlineOnly ? 'translate-x-6' : 'translate-x-1'}`} />
                </div>
                <span className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                  <Video className="h-4 w-4 text-blue-600" /> Online Consultation
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <div
                  onClick={() => setShowAvailableOnly(!showAvailableOnly)}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${showAvailableOnly ? 'bg-green-600' : 'bg-gray-200'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${showAvailableOnly ? 'translate-x-6' : 'translate-x-1'}`} />
                </div>
                <span className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-green-600" /> Available Now
                </span>
              </label>
              <div className="ml-auto">
                <p className="text-sm text-gray-500">
                  Showing <span className="font-bold text-gray-900">{filteredDoctors.length}</span> of{' '}
                  <span className="font-bold text-gray-900">{totalDoctors}</span> doctors
                  {loading && <Loader2 className="h-4 w-4 animate-spin inline ml-2 text-blue-500" />}
                </p>
              </div>
            </div>
          </div>

          {/* Results */}
          {loading && doctors.length === 0 ? (
            <div className="flex items-center justify-center py-32">
              <div className="text-center">
                <Loader2 className="h-14 w-14 text-blue-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Loading doctors...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-32">
              <AlertCircle className="h-14 w-14 text-red-400 mx-auto mb-4" />
              <p className="text-red-500 font-semibold text-lg mb-4">{error}</p>
              <button onClick={fetchDoctors} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg">
                Retry
              </button>
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-32 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <User className="h-20 w-20 text-gray-200 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-400 mb-2">No doctors found</h3>
              <p className="text-gray-400 mb-6">Try adjusting your filters or search terms</p>
              <button
                onClick={() => { setSelectedSpecialization('All Doctors'); setSelectedState('all'); setSelectedCity('all'); setShowOnlineOnly(false); setShowAvailableOnly(false); fetchDoctors(); }}
                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredDoctors.map(doctor => {
                  const id = doctor._id;
                  const inCart = isInCart(id);
                  const justAdded = addedIds.has(id);

                  return (
                    <div
                      key={id}
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col"
                    >
                      {/* Doctor Photo Header */}
                      <div className="relative h-48 bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 overflow-hidden">
                        {doctor.image ? (
                          <img
                            src={`${AppUrl}${doctor.image}`}
                            alt={doctor.name}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                            onError={e => {
                              e.target.onerror = null;
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div
                          className="w-full h-full items-center justify-center bg-gradient-to-br from-blue-200 to-indigo-200"
                          style={{ display: doctor.image ? 'none' : 'flex' }}
                        >
                          <User className="h-20 w-20 text-blue-400" />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                        {/* Status badges */}
                        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                          {doctor.isAvailable && (
                            <span className="inline-flex items-center gap-1 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                              <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" /> Available
                            </span>
                          )}
                          {doctor.onlineAvailable && (
                            <span className="inline-flex items-center gap-1 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                              <Video className="h-2.5 w-2.5" /> Online
                            </span>
                          )}
                        </div>

                        {doctor.isPopular && (
                          <div className="absolute top-3 right-3">
                            <span className="bg-amber-400 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow flex items-center gap-1">
                              <Star className="h-2.5 w-2.5 fill-white" /> Popular
                            </span>
                          </div>
                        )}

                        {doctor.isVerified && (
                          <div className="absolute bottom-3 right-3">
                            <span className="bg-white/90 backdrop-blur-sm text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full shadow flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Verified
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-5 flex flex-col flex-1">
                        <h3 className="font-bold text-gray-900 text-base leading-snug mb-0.5">{doctor.name}</h3>
                        <p className="text-blue-600 font-semibold text-sm mb-2">{doctor.specialization}</p>

                        {/* Rating + Experience */}
                        <div className="flex items-center gap-3 mb-3">
                          <div className="flex items-center gap-1">
                            {renderStars(doctor.rating)}
                            <span className="text-xs font-bold text-gray-700 ml-1">{doctor.rating?.toFixed(1) || '0.0'}</span>
                            <span className="text-xs text-gray-400">({doctor.reviews || 0})</span>
                          </div>
                          <span className="text-gray-300">|</span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {doctor.experience || 0} yrs
                          </span>
                        </div>

                        {/* Languages */}
                        {doctor.languages?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {doctor.languages.slice(0, 2).map((lang, i) => (
                              <span key={i} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100">
                                {lang}
                              </span>
                            ))}
                            {doctor.languages.length > 2 && (
                              <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-semibold rounded-full">+{doctor.languages.length - 2}</span>
                            )}
                          </div>
                        )}

                        {/* Fee */}
                        <div className="mt-auto pt-3 border-t border-gray-100">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <p className="text-xs text-gray-500 font-medium">Consultation Fee</p>
                              <p className="text-xl font-extrabold text-blue-600">
                                {doctor.consultationFee ? `₹${doctor.consultationFee}` : 'Free'}
                              </p>
                            </div>
                            {!doctor.isAvailable && (
                              <span className="text-xs font-semibold text-red-500 bg-red-50 border border-red-100 px-2 py-1 rounded-lg">
                                Unavailable
                              </span>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => handleBookNow(doctor)}
                              disabled={!doctor.isAvailable}
                              className={`py-2.5 rounded-xl font-semibold text-sm transition-all ${
                                doctor.isAvailable
                                  ? 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50'
                                  : 'border-2 border-gray-200 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              Book Now
                            </button>
                            <button
                              onClick={() => handleAddToCart(doctor)}
                              className={`py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-all ${
                                justAdded || inCart
                                  ? 'bg-green-500 text-white'
                                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/25'
                              }`}
                            >
                              {justAdded ? (
                                <><CheckCircle className="h-3.5 w-3.5" /> Added!</>
                              ) : inCart ? (
                                <><CheckCircle className="h-3.5 w-3.5" /> In Cart</>
                              ) : (
                                <><ShoppingCart className="h-3.5 w-3.5" /> Add</>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-10">
                  <div className="flex items-center gap-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-50 hover:border-blue-300 transition-colors"
                    >
                      Previous
                    </button>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let page = totalPages <= 5 ? i + 1 : currentPage <= 3 ? i + 1 : currentPage >= totalPages - 2 ? totalPages - 4 + i : currentPage - 2 + i;
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${
                            currentPage === page ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:bg-blue-50 border border-gray-200'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-50 hover:border-blue-300 transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Trust Badges */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-4 p-5 bg-blue-50 border border-blue-100 rounded-2xl">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="font-bold text-gray-900">All Doctors Verified</p>
                <p className="text-sm text-gray-500">Credentials checked &amp; approved</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-5 bg-green-50 border border-green-100 rounded-2xl">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Phone className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="font-bold text-gray-900">Home Consultation</p>
                <p className="text-sm text-gray-500">Doctor visits available</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-5 bg-amber-50 border border-amber-100 rounded-2xl">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Star className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="font-bold text-gray-900">4.8★ Average Rating</p>
                <p className="text-sm text-gray-500">Highly rated by patients</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Doctors;