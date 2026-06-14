import React, { useState, useEffect } from "react";
import { ShoppingCart, Package, Star, Home, Shield, Clock, Loader2, AlertCircle, CheckCircle, FlaskConical } from "lucide-react";
import Layout from "../../Layout/Layout";
import packageApi from "../../services/packageApi";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";
import { openAuthModal } from "../../redux/slices/authSlice";
import toast from "react-hot-toast";
import api from "../../services/api";
import { AppUrl } from "../../lib/AppUrl";

const FALLBACK = null;

export default function Packs() {
  const [packages, setPackages] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addedIds, setAddedIds] = useState(new Set());

  // Organs
  const [organs, setOrgans] = useState([]);
  const [selectedOrgan, setSelectedOrgan] = useState(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const cartItems = useSelector(s => s.cart.items);

  useEffect(() => {
    api.get("/public/organs").then(r => {
      if (r.data.success) setOrgans(r.data.organs);
    }).catch(() => {});
  }, []);

  useEffect(() => { fetchPackages(); }, [filter, selectedOrgan]);

  const fetchPackages = async () => {
    try {
      setLoading(true); setError(null);
      const params = { category: filter === "all" ? undefined : filter, organId: selectedOrgan || undefined };
      const response = await packageApi.getAllPackages(params);
      if (response.success) {
        setPackages(response.packages.map(pkg => ({
          id: pkg._id || pkg.id,
          name: pkg.name,
          image: pkg.image || FALLBACK,
          profiles: pkg.profiles || 0,
          tests: pkg.testCount || pkg.tests || 0,
          parameters: pkg.parameterCount || pkg.parameters || 0,
          mrp: pkg.originalPrice || 0,
          price: pkg.price || 0,
          discount: pkg.originalPrice && pkg.price ? Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100) : 0,
          category: pkg.category?.toLowerCase() || "general",
          description: pkg.description,
          isPopular: pkg.isPopular,
        })));
      } else { setError("Failed to load packages"); }
    } catch { setError("Unable to load packages. Please check your connection."); }
    finally { setLoading(false); }
  };

  const handleAddToCart = (pkg) => {
    if (!isAuthenticated) { dispatch(openAuthModal()); toast.error("Please sign in to add to cart"); return; }
    dispatch(addToCart({ id: pkg.id, type: "package", name: pkg.name, price: pkg.price, image: pkg.image }));
    setAddedIds(prev => new Set(prev).add(pkg.id));
    toast.success(`${pkg.name} added to cart!`);
    setTimeout(() => setAddedIds(prev => { const n = new Set(prev); n.delete(pkg.id); return n; }), 2000);
  };

  const isInCart = (id) => cartItems.some(i => i.id === id && i.type === "package");

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50">
        {/* Hero Banner */}
        <div className="bg-white pt-10 pb-8 border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#00008B] mb-4">Health Packages</h1>
            <p className="text-gray-500 text-lg">Comprehensive health checkups tailored for you</p>
          </div>
        </div>

        {/* Body Organs Filter */}
        {organs.length > 0 && (
          <div className="bg-white border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Filter by Body Organ</p>
              <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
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
                        ? <img src={`${AppUrl}/uploads/${organ.image}`} alt={organ.name} className="w-full h-full object-cover" />
                        : <Package className="h-5 w-5 text-gray-400" />
                      }
                    </div>
                    <span className="text-xs font-semibold text-gray-700 text-center leading-tight" style={{maxWidth: 60}}>{organ.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-500 font-medium">
              <span className="text-gray-900 font-bold text-lg">{packages.length}</span> packages found
              {selectedOrgan && <span className="ml-1 text-blue-600"> • {organs.find(o => o._id === selectedOrgan)?.name}</span>}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="text-center"><Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" /><p className="text-gray-500">Loading packages...</p></div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
              <p className="text-red-500 font-semibold mb-4">{error}</p>
              <button onClick={fetchPackages} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">Retry</button>
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-24">
              <Package className="h-20 w-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-400 mb-2">No packages found</h3>
              <button onClick={() => { setFilter("all"); setSelectedOrgan(null); }} className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">View All</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map(pkg => (
                <div key={pkg.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                    {pkg.image ? (
                      <img src={pkg.image} alt={pkg.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }} />
                    ) : null}
                    <div className={`w-full h-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 ${pkg.image ? "hidden" : "flex"}`}>
                      <Package className="h-20 w-20 text-blue-300" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                    {pkg.discount > 0 && (
                      <div className="absolute top-3 left-3"><span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">{pkg.discount}% OFF</span></div>
                    )}
                    {pkg.isPopular && (
                      <div className="absolute top-3 right-3"><span className="bg-amber-400 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow flex items-center gap-1"><Star className="h-3 w-3 fill-white" /> Popular</span></div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-bold text-gray-900 text-lg mb-3 line-clamp-2 leading-snug">{pkg.name}</h3>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {[{ label: "Profiles", value: pkg.profiles, color: "blue" }, { label: "Tests", value: pkg.tests, color: "green" }, { label: "Params", value: pkg.parameters, color: "purple" }].map(s => (
                        <div key={s.label} className={`text-center p-2 bg-${s.color}-50 rounded-xl`}>
                          <p className={`text-lg font-bold text-${s.color}-700`}>{s.value}</p>
                          <p className="text-xs text-gray-500">{s.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Price */}
                    <div className="mb-4 mt-auto">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-blue-600">₹{pkg.price.toLocaleString("en-IN")}</span>
                        {pkg.mrp > pkg.price && <del className="text-gray-400 text-sm">₹{pkg.mrp.toLocaleString("en-IN")}</del>}
                      </div>
                      {pkg.mrp > pkg.price && <p className="text-green-600 text-sm font-semibold">Save ₹{(pkg.mrp - pkg.price).toLocaleString("en-IN")}</p>}
                    </div>

                    {/* Buttons - 3 buttons */}
                    <div className="grid grid-cols-3 gap-2">
                      <button onClick={() => navigate(`/package/${pkg.id}`)}
                        className="py-2.5 border-2 border-gray-300 text-gray-600 rounded-xl font-semibold text-xs hover:border-blue-400 hover:text-blue-600 transition-colors">
                        Details
                      </button>
                      <button onClick={() => navigate(`/package/${pkg.id}/book`)}
                        className="py-2.5 border-2 border-blue-600 text-blue-600 rounded-xl font-semibold text-xs hover:bg-blue-50 transition-colors">
                        Book
                      </button>
                      <button onClick={() => handleAddToCart(pkg)}
                        className={`py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-1 transition-all ${isInCart(pkg.id) || addedIds.has(pkg.id) ? "bg-green-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30"}`}>
                        {addedIds.has(pkg.id) ? <CheckCircle className="h-4 w-4" /> : isInCart(pkg.id) ? <CheckCircle className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Trust Banner */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[{ icon: Shield, title: "NABL Accredited", desc: "Certified quality labs", color: "blue" }, { icon: Clock, title: "Same Day Reports", desc: "Fast turnaround times", color: "green" }, { icon: Home, title: "Free Home Collection", desc: "At your doorstep", color: "purple" }].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className={`flex items-center gap-4 p-5 bg-${color}-50 border border-${color}-100 rounded-2xl`}>
                <div className={`w-12 h-12 bg-${color}-100 rounded-xl flex items-center justify-center flex-shrink-0`}><Icon className={`h-6 w-6 text-${color}-600`} /></div>
                <div><p className="font-bold text-gray-900">{title}</p><p className="text-sm text-gray-500">{desc}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`.scrollbar-hide{-ms-overflow-style:none;scrollbar-width:none;}.scrollbar-hide::-webkit-scrollbar{display:none;}`}</style>
    </Layout>
  );
}
