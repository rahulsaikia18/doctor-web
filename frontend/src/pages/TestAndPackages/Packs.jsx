import React, { useState, useEffect } from "react";
import { Search, ShoppingCart, Package, Star, ChevronRight, Home, Shield, Clock, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import Layout from "../../Layout/Layout";
import packageApi from "../../services/packageApi";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";
import { openAuthModal } from "../../redux/slices/authSlice";
import toast from "react-hot-toast";

const FALLBACK = "https://via.placeholder.com/400x300/3b82f6/ffffff?text=Package";

const categories = [
  { id: "all", name: "All Packages" },
  { id: "bone", name: "Bone Health" },
  { id: "liver", name: "Liver Health" },
  { id: "kidney", name: "Kidney Health" },
  { id: "thyroid", name: "Thyroid Health" },
  { id: "heart", name: "Heart Health" },
  { id: "diabetes", name: "Diabetes" },
  { id: "women", name: "Women's Health" },
];

export default function Packs() {
  const [packages, setPackages] = useState([]);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addedIds, setAddedIds] = useState(new Set());

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const cartItems = useSelector(s => s.cart.items);

  useEffect(() => { fetchPackages(); }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true); setError(null);
      const response = await packageApi.getAllPackages();
      if (response.success) {
        setPackages(response.packages.map(pkg => ({
          id: pkg._id,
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

  const filtered = packages.filter(p => {
    const matchCat = filter === "all" || p.category === filter;
    const matchSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30">
        {/* Hero Banner */}
        <div className="relative bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 pt-32 pb-16 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 right-20 w-64 h-64 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-10 w-96 h-96 bg-indigo-300 rounded-full blur-3xl" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-blue-200 text-sm mb-6">
              <button onClick={() => navigate("/")} className="hover:text-white flex items-center gap-1"><Home className="h-3.5 w-3.5" /> Home</button>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-white font-semibold">Health Packages</span>
            </nav>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
              Health Packages
            </h1>
            <p className="text-blue-100 text-lg max-w-2xl mb-8">
              Comprehensive health checkup packages from NABL-accredited labs — designed for every need and budget.
            </p>
            {/* Search */}
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search packages..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white shadow-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-400 font-medium"
              />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Category Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setFilter(cat.id)}
                className={`px-5 py-2.5 rounded-full font-semibold text-sm transition-all duration-200 ${filter === cat.id ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-105" : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-600"}`}>
                {cat.name}
              </button>
            ))}
          </div>

          {/* Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-500 font-medium">
              <span className="text-gray-900 font-bold text-lg">{filtered.length}</span> packages found
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="text-center">
                <Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-500">Loading packages...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
              <p className="text-red-500 font-semibold mb-4">{error}</p>
              <button onClick={fetchPackages} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">Retry</button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24">
              <Package className="h-20 w-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-400 mb-2">No packages found</h3>
              <button onClick={() => { setFilter("all"); setSearchTerm(""); }} className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">View All</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(pkg => (
                <div key={pkg.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100">
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={e => { e.target.onerror = null; e.target.src = FALLBACK; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    {pkg.discount > 0 && (
                      <div className="absolute top-3 left-3">
                        <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">{pkg.discount}% OFF</span>
                      </div>
                    )}
                    {pkg.isPopular && (
                      <div className="absolute top-3 right-3">
                        <span className="bg-amber-400 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow flex items-center gap-1"><Star className="h-3 w-3 fill-white" /> Popular</span>
                      </div>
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

                    {/* Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => navigate(`/package/${pkg.id}/book`)}
                        className="py-2.5 border-2 border-blue-600 text-blue-600 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-colors">
                        Book Now
                      </button>
                      <button
                        onClick={() => handleAddToCart(pkg)}
                        className={`py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-all ${isInCart(pkg.id) || addedIds.has(pkg.id) ? "bg-green-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30"}`}>
                        {addedIds.has(pkg.id) ? <><CheckCircle className="h-4 w-4" /> Added!</> : isInCart(pkg.id) ? <><CheckCircle className="h-4 w-4" /> In Cart</> : <><ShoppingCart className="h-4 w-4" /> Add to Cart</>}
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
                <div className={`w-12 h-12 bg-${color}-100 rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`h-6 w-6 text-${color}-600`} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{title}</p>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
