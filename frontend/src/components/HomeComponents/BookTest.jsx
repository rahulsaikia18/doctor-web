import React, { useState, useEffect, useRef } from 'react';
import { Stethoscope, Clock, Shield, ChevronLeft, ChevronRight, Activity, Loader2, ShoppingCart, CheckCircle, FlaskConical } from 'lucide-react';
import { testApi } from '../../services/testApi';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { openAuthModal } from '../../redux/slices/authSlice';
import toast from 'react-hot-toast';

function BookTest() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tests, setTests] = useState([]);
  const [error, setError] = useState(null);
  const [addedIds, setAddedIds] = useState(new Set());
  const [organs, setOrgans] = useState([]);
  const [selectedOrgan, setSelectedOrgan] = useState(null);
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const cartItems = useSelector(s => s.cart.items);

  useEffect(() => {
    api.get("/public/organs").then(r => {
      if (r.data.success) setOrgans(r.data.organs);
    }).catch(() => {});
  }, []);

  useEffect(() => { fetchPopularTests(); }, [selectedOrgan]);

  const fetchPopularTests = async () => {
    try {
      setLoading(true); setError(null);
      let response;
      if (selectedOrgan) {
        response = await testApi.public.getAllTests({ organId: selectedOrgan, sort: 'popular', limit: 12 });
      } else {
        response = await testApi.public.getPopularTests(12);
      }
      if (response.success) setTests(response.tests);
      else setError('Failed to load popular tests');
    } catch (err) {
      setError('Unable to load tests. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Auto scroll
  useEffect(() => {
    if (isPaused || loading || tests.length === 0) return;
    const interval = setInterval(() => {
      if (scrollContainerRef.current) {
        const container = scrollContainerRef.current;
        const maxScroll = container.scrollWidth - container.clientWidth;
        if (container.scrollLeft >= maxScroll - 10) {
          container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          container.scrollBy({ left: 304, behavior: 'smooth' });
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [isPaused, tests.length, loading]);

  const scrollLeft = () => scrollContainerRef.current?.scrollBy({ left: -304, behavior: 'smooth' });
  const scrollRight = () => scrollContainerRef.current?.scrollBy({ left: 304, behavior: 'smooth' });

  const handleAddToCart = (test) => {
    if (!isAuthenticated) { dispatch(openAuthModal()); toast.error("Please sign in to add to cart"); return; }
    dispatch(addToCart({ id: test.id, type: "test", name: test.title, price: test.discountedPrice || test.originalPrice || 0, image: test.image }));
    setAddedIds(prev => new Set(prev).add(test.id));
    toast.success(`${test.title} added to cart!`);
    setTimeout(() => setAddedIds(prev => { const n = new Set(prev); n.delete(test.id); return n; }), 2000);
  };

  const isInCart = (id) => cartItems.some(i => i.id === id && i.type === "test");

  const formatPrice = (amount) => {
    if (!amount) return '₹0';
    return '₹' + amount.toLocaleString('en-IN');
  };

  const getCategoryColor = (category) => {
    if (!category) return 'bg-gray-100 text-gray-700';
    const c = category.toLowerCase();
    if (c.includes('blood')) return 'bg-red-100 text-red-700';
    if (c.includes('thyroid')) return 'bg-orange-100 text-orange-700';
    if (c.includes('liver')) return 'bg-green-100 text-green-700';
    if (c.includes('kidney')) return 'bg-blue-100 text-blue-700';
    if (c.includes('diabet')) return 'bg-purple-100 text-purple-700';
    if (c.includes('heart')) return 'bg-pink-100 text-pink-700';
    if (c.includes('vitamin')) return 'bg-yellow-100 text-yellow-700';
    return 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-b from-blue-50/50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-cyan-600 font-semibold text-sm uppercase tracking-widest">Diagnostics</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-1">Book Diagnostic Tests</h2>
          </div>
          <div className="flex gap-5 overflow-hidden">
            {[1,2,3,4].map(i => (
              <div key={i} className="flex-shrink-0 w-72 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
                <div className="h-44 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-8 bg-gray-200 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || tests.length === 0) {
    return (
      <section className="py-16 bg-gradient-to-b from-blue-50/50 to-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <FlaskConical className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Book Diagnostic Tests</h2>
          <p className="text-gray-500 mb-4">{error || "No popular tests available."}</p>
          {error && <button onClick={fetchPopularTests} className="px-6 py-2 bg-cyan-600 text-white rounded-xl font-semibold hover:bg-cyan-700">Retry</button>}
        </div>
      </section>
    );
  }

  return (
    <section
      className="py-16 bg-gradient-to-b from-blue-50/50 to-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-cyan-600 font-semibold text-sm uppercase tracking-widest">Diagnostics</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-1">Book Diagnostic Tests</h2>
            <p className="text-gray-500 mt-2 max-w-xl">Accurate results from NABL-accredited labs with free home sample collection.</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={scrollLeft} className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-cyan-50 hover:border-cyan-300 transition-all shadow-sm" aria-label="Scroll left">
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>
            <button onClick={scrollRight} className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-cyan-50 hover:border-cyan-300 transition-all shadow-sm" aria-label="Scroll right">
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
            <button onClick={() => navigate('/tests')} className="px-5 py-2.5 bg-cyan-600 text-white text-sm font-semibold rounded-xl hover:bg-cyan-700 transition-colors shadow-md shadow-cyan-500/20">
              View All
            </button>
          </div>
        </div>

        {/* Body Organs Filter */}
        {organs.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Filter by Body Organ</p>
            <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <button
                onClick={() => setSelectedOrgan(null)}
                className={`flex flex-col items-center gap-1.5 min-w-[64px] p-2 rounded-xl border-2 transition-all ${!selectedOrgan ? "border-cyan-500 bg-cyan-50" : "border-gray-100 bg-white hover:border-cyan-300"}`}
              >
                <div className="w-10 h-10 rounded-full bg-cyan-100 flex items-center justify-center">
                  <FlaskConical className="h-5 w-5 text-cyan-600" />
                </div>
                <span className="text-xs font-semibold text-gray-700">All</span>
              </button>
              {organs.map(organ => (
                <button
                  key={organ._id}
                  onClick={() => setSelectedOrgan(selectedOrgan === organ._id ? null : organ._id)}
                  className={`flex flex-col items-center gap-1.5 min-w-[64px] p-2 rounded-xl border-2 transition-all ${selectedOrgan === organ._id ? "border-cyan-500 bg-cyan-50" : "border-gray-100 bg-white hover:border-cyan-300"}`}
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center border border-gray-200">
                    {organ.image
                      ? <img src={organ.image} alt={organ.name} className="w-full h-full object-cover" />
                      : <FlaskConical className="h-5 w-5 text-gray-400" />
                    }
                  </div>
                  <span className="text-xs font-semibold text-gray-700 text-center leading-tight" style={{maxWidth: 60}}>{organ.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Features strip */}
        <div className="flex flex-wrap gap-4 mb-8">
          {[
            { Icon: Stethoscope, label: 'Expert Doctors', color: 'blue' },
            { Icon: Clock, label: 'Same Day Reports', color: 'cyan' },
            { Icon: Shield, label: 'NABL Accredited', color: 'green' },
          ].map(({ Icon, label, color }) => (
            <div key={label} className={`flex items-center gap-2 px-4 py-2 bg-${color}-50 border border-${color}-100 rounded-full`}>
              <Icon className={`h-4 w-4 text-${color}-600`} />
              <span className={`text-${color}-700 text-sm font-semibold`}>{label}</span>
            </div>
          ))}
        </div>

        {/* Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto gap-5 pb-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {tests.map((test) => {
            const inCart = isInCart(test.id);
            const justAdded = addedIds.has(test.id);

            return (
              <div
                key={test.id}
                className="flex-shrink-0 w-72 bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:-translate-y-1 group flex flex-col"
              >
                {/* Image area */}
                <div className="relative h-44 bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-100 overflow-hidden">
                  {(test.icon || test.image) ? (
                    <img
                      src={test.icon || test.image}
                      alt={test.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className="w-full h-full items-center justify-center"
                    style={{ display: (test.icon || test.image) ? 'none' : 'flex' }}
                  >
                    <FlaskConical className="h-16 w-16 text-cyan-300" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                  {test.discountPercentage > 0 && (
                    <div className="absolute top-3 left-3">
                      <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
                        {test.discountPercentage}% OFF
                      </span>
                    </div>
                  )}
                  {test.category && (
                    <div className="absolute bottom-3 left-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getCategoryColor(test.category)}`}>
                        {test.category}
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                  <h3
                    className="font-bold text-gray-900 text-base mb-3 line-clamp-2 leading-snug hover:text-cyan-600 cursor-pointer transition-colors flex-1"
                    onClick={() => navigate(`/tests/${test.id}`)}
                  >
                    {test.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1"><Activity className="h-3 w-3" />{Array.isArray(test.parameters) ? test.parameters.length : (test.parameters || 1)} params</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{test.reportTime || '24h'}</span>
                  </div>

                  {/* Price */}
                  <div className="mb-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-cyan-600">{formatPrice(test.discountedPrice)}</span>
                      {test.discountPercentage > 0 && (
                        <del className="text-gray-400 text-sm">{formatPrice(test.originalPrice)}</del>
                      )}
                    </div>
                    {test.discountPercentage > 0 && (
                      <p className="text-green-600 text-sm font-semibold">Save {test.discountPercentage}%</p>
                    )}
                  </div>

                  {/* Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => navigate(`/tests/${test.id}`)}
                      className="py-2.5 border-2 border-cyan-600 text-cyan-600 rounded-xl font-semibold text-sm hover:bg-cyan-50 transition-colors"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => handleAddToCart(test)}
                      className={`py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-all ${
                        justAdded || inCart
                          ? 'bg-green-500 text-white'
                          : 'bg-cyan-600 text-white hover:bg-cyan-700 shadow-md shadow-cyan-500/25'
                      }`}
                    >
                      {justAdded ? <><CheckCircle className="h-3.5 w-3.5" /> Added!</> : inCart ? <><CheckCircle className="h-3.5 w-3.5" /> In Cart</> : <><ShoppingCart className="h-3.5 w-3.5" /> Add</>}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        section div::-webkit-scrollbar { display: none; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>
    </section>
  );
}

export default BookTest;