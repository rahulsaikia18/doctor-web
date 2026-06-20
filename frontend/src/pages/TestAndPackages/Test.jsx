import React, { useState, useEffect } from "react";
import { ShoppingCart, FlaskConical, Star, Home, Shield, Clock, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import Layout from "../../Layout/Layout";
import { testApi } from "../../services/testApi";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";
import { openAuthModal } from "../../redux/slices/authSlice";
import toast from "react-hot-toast";
import api from "../../services/api";
import { AppUrl } from "../../lib/AppUrl";

export default function Test() {
  const [tests, setTests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selectedSort, setSelectedSort] = useState("popular");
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

  useEffect(() => { fetchTests(); }, [filter, selectedSort, selectedOrgan]);

  const fetchTests = async () => {
    try {
      setLoading(true); setError(null);
      const params = {
        category: filter === "all" ? undefined : filter,
        sort: selectedSort,
        limit: 50,
        organId: selectedOrgan || undefined
      };
      const response = await testApi.public.getAllTests(params);
      if (response.success) {
        setTests(response.tests || []);
        setCategories([{ id: "all", name: "All Tests" }, ...(response.categories || [])]);
      } else { setError("Failed to load tests"); }
    } catch { setError("Unable to load tests. Please check your connection."); }
    finally { setLoading(false); }
  };

  const handleAddToCart = (test) => {
    if (!isAuthenticated) { dispatch(openAuthModal()); toast.error("Please sign in to add to cart"); return; }
    dispatch(addToCart({ id: test.id, type: "test", name: test.name, price: test.price, image: test.icon }));
    setAddedIds(prev => new Set(prev).add(test.id));
    toast.success(`${test.name} added to cart!`);
    setTimeout(() => setAddedIds(prev => { const n = new Set(prev); n.delete(test.id); return n; }), 2000);
  };

  const isInCart = (id) => cartItems.some(i => i.id === id && i.type === "test");

  const sortOptions = [
    { id: "popular", label: "Most Popular" }, { id: "price-low", label: "Price: Low to High" },
    { id: "price-high", label: "Price: High to Low" }, { id: "name", label: "A to Z" },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50">
        {/* Hero */}
        <div className="bg-white pt-10 pb-8 border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#00008B] mb-6">Diagnostic Tests</h1>
            <select value={selectedSort} onChange={e => setSelectedSort(e.target.value)}
              className="px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 font-semibold focus:outline-none cursor-pointer">
              {sortOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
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
                    <FlaskConical className="h-5 w-5 text-blue-600" />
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
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Category Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setFilter(cat.id)}
                className={`px-4 py-2 rounded-full font-semibold text-sm transition-all duration-200 ${filter === cat.id ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-105" : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-600"}`}>
                {cat.name}
                {cat.count > 0 && <span className="ml-1.5 opacity-70">({cat.count})</span>}
              </button>
            ))}
          </div>

          {/* Results header */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-500 font-medium">
              <span className="text-gray-900 font-bold text-lg">{tests.length}</span> tests found
              {filter !== "all" && <span className="text-blue-600"> in {categories.find(c => c.id === filter)?.name}</span>}
              {selectedOrgan && <span className="ml-1 text-blue-600"> • {organs.find(o => o._id === selectedOrgan)?.name}</span>}
            </p>
            {loading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="h-4 w-4 animate-spin" /> Updating...</div>}
          </div>

          {loading && tests.length === 0 ? (
            <div className="flex items-center justify-center py-24">
              <div className="text-center"><Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" /><p className="text-gray-500">Loading tests...</p></div>
            </div>
          ) : error ? (
            <div className="text-center py-24">
              <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <p className="text-red-500 font-semibold mb-4">{error}</p>
              <button onClick={fetchTests} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">Retry</button>
            </div>
          ) : tests.length === 0 ? (
            <div className="text-center py-24">
              <FlaskConical className="h-20 w-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-400 mb-2">No tests found</h3>
              <button onClick={() => { setFilter("all"); setSelectedOrgan(null); }} className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">View All</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {tests.map(test => (
                <div key={test.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                  <div className="relative h-40 bg-gradient-to-br from-blue-50 via-cyan-50 to-indigo-100 flex items-center justify-center overflow-hidden">
                    {test.icon ? (
                      <img src={test.icon} alt={test.name} className="h-24 w-24 object-contain group-hover:scale-110 transition-transform duration-300"
                        onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }} />
                    ) : null}
                    <div className={`h-24 w-24 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center ${test.icon ? "hidden" : "flex"}`}>
                      <FlaskConical className="h-12 w-12 text-white" />
                    </div>
                    {test.discount > 0 && (
                      <div className="absolute top-3 left-3"><span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{test.discount}% OFF</span></div>
                    )}
                    {test.isPopular && (
                      <div className="absolute top-3 right-3"><span className="bg-amber-400 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5"><Star className="h-2.5 w-2.5 fill-white" /> Popular</span></div>
                    )}
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full w-fit mb-2">{test.category || "General"}</span>
                    <h3 className="font-bold text-gray-900 text-base mb-2 line-clamp-2 leading-snug flex-1">{test.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                      <span className="flex items-center gap-1"><FlaskConical className="h-3 w-3" />{Array.isArray(test.parameters) ? test.parameters.length : (test.parameters || 1)} Params</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{test.reportTime || "24h"}</span>
                    </div>
                    <div className="mb-3">
                      {test.discount > 0 && <del className="text-xs text-gray-400">₹{(test.mrp || 0).toLocaleString("en-IN")}</del>}
                      <p className="text-xl font-extrabold text-blue-600">₹{(test.price || 0).toLocaleString("en-IN")}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => navigate(`/tests/${test.id}`)} className="py-2 border-2 border-blue-500 text-blue-600 rounded-xl font-semibold text-xs hover:bg-blue-50 transition-colors">Details</button>
                      <button onClick={() => handleAddToCart(test)}
                        className={`py-2 rounded-xl font-semibold text-xs flex items-center justify-center gap-1 transition-all ${addedIds.has(test.id) || isInCart(test.id) ? "bg-green-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30"}`}>
                        {addedIds.has(test.id) ? <><CheckCircle className="h-3.5 w-3.5" /> Added!</> : isInCart(test.id) ? <><CheckCircle className="h-3.5 w-3.5" /> In Cart</> : <><ShoppingCart className="h-3.5 w-3.5" /> Add</>}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Trust */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[{ icon: Shield, title: "NABL Accredited", desc: "Highest quality standards", color: "blue" }, { icon: Clock, title: "Fast Reports", desc: "Results in 24 hours", color: "cyan" }, { icon: Home, title: "Home Collection", desc: "Free sample pickup", color: "green" }].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className={`flex items-center gap-4 p-5 bg-white border border-gray-100 rounded-2xl shadow-sm`}>
                <div className={`w-12 h-12 bg-${color}-50 rounded-xl flex items-center justify-center flex-shrink-0`}><Icon className={`h-6 w-6 text-${color}-600`} /></div>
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