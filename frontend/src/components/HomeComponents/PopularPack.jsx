import React, { useState, useEffect, useRef } from "react";
import { Heart, ChevronLeft, ChevronRight, ShoppingCart, CheckCircle, Package, FlaskConical } from "lucide-react";
import packageApi from "../../services/packageApi";
import api from "../../services/api";
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { openAuthModal } from '../../redux/slices/authSlice';
import toast from 'react-hot-toast';

function PopularPack() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => { fetchPopularPackages(); }, [selectedOrgan]);

  const fetchPopularPackages = async () => {
    try {
      setLoading(true);
      let response;
      if (selectedOrgan) {
        response = await packageApi.getAllPackages({ organId: selectedOrgan, limit: 12 });
      } else {
        response = await packageApi.getPopularPackages(12);
      }
      if (response.success) {
        setPackages(response.packages || []);
      } else {
        setError('Failed to load packages');
      }
    } catch (err) {
      setError('Error loading packages. Please try again.');
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  // Auto scroll
  useEffect(() => {
    if (isPaused || loading || packages.length === 0) return;
    const interval = setInterval(() => {
      if (scrollContainerRef.current) {
        const container = scrollContainerRef.current;
        const scrollAmount = 324;
        const maxScroll = container.scrollWidth - container.clientWidth;
        if (container.scrollLeft >= maxScroll - 10) {
          container.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          container.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isPaused, packages.length, loading]);

  const scrollLeft = () => scrollContainerRef.current?.scrollBy({ left: -324, behavior: "smooth" });
  const scrollRight = () => scrollContainerRef.current?.scrollBy({ left: 324, behavior: "smooth" });

  const handleAddToCart = (pkg) => {
    if (!isAuthenticated) { dispatch(openAuthModal()); toast.error("Please sign in to add to cart"); return; }
    const id = pkg._id || pkg.id;
    dispatch(addToCart({ id, type: "package", name: pkg.title || pkg.name, price: pkg.discountedPriceNum || pkg.price || 0, image: pkg.image }));
    setAddedIds(prev => new Set(prev).add(id));
    toast.success(`${pkg.title || pkg.name} added to cart!`);
    setTimeout(() => setAddedIds(prev => { const n = new Set(prev); n.delete(id); return n; }), 2000);
  };

  const isInCart = (pkg) => {
    const id = pkg._id || pkg.id;
    return cartItems.some(i => i.id === id && i.type === "package");
  };

  const handleDetails = (link) => {
    const packageId = link?.split('/').pop();
    if (packageId) navigate(`/package/${packageId}`);
  };

  // Skeleton loader
  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-b from-white to-blue-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-blue-600 font-semibold text-sm uppercase tracking-widest">Best Sellers</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2">Popular Health Packages</h2>
          </div>
          <div className="flex gap-6 overflow-hidden">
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

  if (error || packages.length === 0) {
    return (
      <section className="py-16 bg-gradient-to-b from-white to-blue-50/50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Popular Health Packages</h2>
          <p className="text-gray-500 mb-4">{error || "No packages available at the moment."}</p>
          {error && <button onClick={fetchPopularPackages} className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">Retry</button>}
        </div>
      </section>
    );
  }

  return (
    <section
      className="py-16 bg-gradient-to-b from-white to-blue-50/50"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-blue-600 font-semibold text-sm uppercase tracking-widest">Best Sellers</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-1">Popular Health Packages</h2>
            <p className="text-gray-500 mt-2 max-w-xl">Comprehensive health checkup packages from NABL-accredited labs — designed for every need.</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={scrollLeft} className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-blue-50 hover:border-blue-300 transition-all shadow-sm" aria-label="Scroll left">
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>
            <button onClick={scrollRight} className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-blue-50 hover:border-blue-300 transition-all shadow-sm" aria-label="Scroll right">
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
            <button onClick={() => navigate('/packages')} className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20">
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
                className={`flex flex-col items-center gap-1.5 min-w-[64px] p-2 rounded-xl border-2 transition-all ${!selectedOrgan ? "border-blue-500 bg-blue-50" : "border-gray-100 bg-white hover:border-blue-300"}`}
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Package className="h-5 w-5 text-blue-600" />
                </div>
                <span className="text-xs font-semibold text-gray-700">All</span>
              </button>
              {organs.map(organ => (
                <button
                  key={organ._id}
                  onClick={() => setSelectedOrgan(selectedOrgan === organ._id ? null : organ._id)}
                  className={`flex flex-col items-center gap-1.5 min-w-[64px] p-2 rounded-xl border-2 transition-all ${selectedOrgan === organ._id ? "border-blue-500 bg-blue-50" : "border-gray-100 bg-white hover:border-blue-300"}`}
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

        {/* Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto gap-5 pb-4"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {packages.map((pkg) => {
            const id = pkg._id || pkg.id;
            const inCart = isInCart(pkg);
            const justAdded = addedIds.has(id);

            return (
              <div
                key={id}
                className="flex-shrink-0 w-72 bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:-translate-y-1 group flex flex-col"
              >
                {/* Image */}
                <div className="relative h-44 bg-gradient-to-br from-blue-50 to-indigo-100 overflow-hidden">
                  {pkg.image ? (
                    <img
                      src={pkg.image}
                      alt={pkg.title || pkg.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="w-full h-full items-center justify-center" style={{ display: pkg.image ? 'none' : 'flex' }}>
                    <Package className="h-16 w-16 text-blue-300" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  {pkg.discount && (
                    <div className="absolute top-3 left-3">
                      <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
                        {pkg.discount} OFF
                      </span>
                    </div>
                  )}
                  <button className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all opacity-0 group-hover:opacity-100">
                    <Heart className="h-4 w-4 text-gray-500" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                  <h3
                    className="font-bold text-gray-900 text-base mb-3 line-clamp-2 leading-snug hover:text-blue-600 cursor-pointer transition-colors"
                    onClick={() => handleDetails(pkg.link || pkg._id || pkg.id)}
                  >
                    {pkg.title || pkg.name}
                  </h3>

                  {/* Stats */}
                  <div className="flex gap-2 mb-4 flex-wrap">
                    {pkg.tests && <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full">{Array.isArray(pkg.tests) ? pkg.tests.length : pkg.tests} Tests</span>}
                    {pkg.parameters && <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full">{Array.isArray(pkg.parameters) ? pkg.parameters.length : pkg.parameters} Params</span>}
                    {pkg.gender && <span className="px-2.5 py-1 bg-purple-50 text-purple-700 text-xs font-semibold rounded-full">{pkg.gender}</span>}
                  </div>

                  {/* Price */}
                  <div className="mb-4 mt-auto">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-blue-600">{pkg.discountedPrice || `₹${pkg.price || 0}`}</span>
                      {pkg.originalPrice && <del className="text-gray-400 text-sm">{pkg.originalPrice}</del>}
                    </div>
                    {pkg.discount && <p className="text-green-600 text-sm font-semibold">Save {pkg.discount}</p>}
                  </div>

                  {/* Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleDetails(pkg.link || pkg._id || pkg.id)}
                      className="py-2.5 border-2 border-blue-500 text-blue-600 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-colors"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => handleAddToCart(pkg)}
                      className={`py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-all ${
                        justAdded || inCart
                          ? "bg-green-500 text-white"
                          : "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/25"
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

export default PopularPack;