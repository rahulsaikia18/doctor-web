import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Package, ShoppingCart, Clock, Shield, Home, CheckCircle,
  ChevronLeft, Star, AlertCircle, Loader2, Users, FlaskConical
} from "lucide-react";
import Layout from "../../Layout/Layout";
import api from "../../services/api";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";
import { openAuthModal } from "../../redux/slices/authSlice";
import toast from "react-hot-toast";

export default function PackageDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const cartItems = useSelector(s => s.cart.items);

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchPackage = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/public/packages/${id}`);
        if (res.data.success) setPkg(res.data.package);
        else setError("Package not found");
      } catch {
        setError("Failed to load package details");
      } finally {
        setLoading(false);
      }
    };
    fetchPackage();
  }, [id]);

  const isInCart = cartItems.some(i => i.id === id && i.type === "package");

  const handleAddToCart = () => {
    if (!isAuthenticated) { dispatch(openAuthModal()); toast.error("Please sign in to add to cart"); return; }
    dispatch(addToCart({ id: pkg.id || pkg._id, type: "package", name: pkg.name, price: pkg.price, image: pkg.image }));
    setAdded(true);
    toast.success(`${pkg.name} added to cart!`);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBook = () => navigate(`/package/${id}/book`);

  if (loading) return (
    <Layout>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center"><Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" /><p className="text-gray-500">Loading package details...</p></div>
      </div>
    </Layout>
  );

  if (error || !pkg) return (
    <Layout>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Package Not Found</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button onClick={() => navigate("/packages")} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">Browse Packages</button>
        </div>
      </div>
    </Layout>
  );

  const discount = pkg.originalPrice && pkg.price ? Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100) : 0;
  const savings = pkg.originalPrice && pkg.price ? pkg.originalPrice - pkg.price : 0;

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <button onClick={() => navigate("/packages")} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors">
              <ChevronLeft className="h-4 w-4" /> Back to Packages
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {pkg.image && (
                  <div className="h-56 overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100">
                    <img src={pkg.image} alt={pkg.name} className="w-full h-full object-cover" onError={e => { e.target.style.display = "none"; }} />
                  </div>
                )}
                {!pkg.image && (
                  <div className="h-32 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                    <Package className="h-16 w-16 text-blue-300" />
                  </div>
                )}
                <div className="p-8">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {pkg.category && <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">{pkg.category}</span>}
                    {pkg.isPopular && <span className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full flex items-center gap-1"><Star className="h-3 w-3 fill-amber-500" /> Popular</span>}
                    {discount > 0 && <span className="px-3 py-1 bg-red-50 text-red-700 text-xs font-bold rounded-full">{discount}% OFF</span>}
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">{pkg.name}</h1>
                  {pkg.description && <p className="text-gray-500 text-base leading-relaxed">{pkg.description}</p>}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Profiles", value: pkg.profiles || 0, icon: Users, color: "blue" },
                  { label: "Tests", value: pkg.testCount || 0, icon: FlaskConical, color: "green" },
                  { label: "Parameters", value: pkg.parameterCount || 0, icon: Package, color: "purple" },
                ].map(item => (
                  <div key={item.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
                    <div className={`w-12 h-12 bg-${item.color}-50 rounded-xl flex items-center justify-center mx-auto mb-3`}>
                      <item.icon className={`h-6 w-6 text-${item.color}-600`} />
                    </div>
                    <p className={`text-2xl font-bold text-${item.color}-700`}>{item.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.label}</p>
                  </div>
                ))}
              </div>

              {/* Benefits */}
              {pkg.benefits?.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Package Benefits</h2>
                  <ul className="space-y-2">
                    {pkg.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-3 text-gray-700">
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suitable For */}
              {pkg.suitableFor?.length > 0 && (
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
                  <h2 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2"><Users className="h-5 w-5" /> Suitable For</h2>
                  <div className="flex flex-wrap gap-2">
                    {pkg.suitableFor.map((s, i) => (
                      <span key={i} className="px-3 py-1.5 bg-white text-blue-700 rounded-full text-sm font-semibold border border-blue-200">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Conditions */}
              {pkg.conditions && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-3">Conditions Covered</h2>
                  <p className="text-gray-600 leading-relaxed">{pkg.conditions}</p>
                </div>
              )}

              {/* Tests List */}
              {pkg.tests?.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Included Tests ({pkg.tests.length})</h2>
                  </div>
                  <ul className="divide-y divide-gray-100">
                    {pkg.tests.map((t, i) => {
                      const test = t.test || t;
                      return (
                        <li key={i} className="px-6 py-4 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0"><FlaskConical className="h-4 w-4 text-blue-500" /></div>
                          <span className="text-gray-800 font-medium">{typeof test === "object" ? test.title : test}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            {/* Sticky Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-6">
                <div className="mb-5">
                  {discount > 0 && (
                    <div className="flex items-center gap-2 mb-1">
                      <del className="text-gray-400 text-sm">₹{(pkg.originalPrice || 0).toLocaleString("en-IN")}</del>
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
                    </div>
                  )}
                  <p className="text-3xl font-extrabold text-blue-600">₹{(pkg.price || 0).toLocaleString("en-IN")}</p>
                  {savings > 0 && <p className="text-green-600 text-sm font-semibold mt-1">You save ₹{savings.toLocaleString("en-IN")}</p>}
                </div>

                <button onClick={handleBook}
                  className="w-full py-3.5 rounded-xl font-bold text-base flex items-center justify-center gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all mb-3">
                  Book Now
                </button>

                <button onClick={handleAddToCart}
                  className={`w-full py-3 rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-all border-2 ${added || isInCart ? "bg-green-500 text-white border-green-500" : "border-blue-200 text-blue-600 hover:bg-blue-50"}`}>
                  {added ? <><CheckCircle className="h-5 w-5" /> Added!</> : isInCart ? <><CheckCircle className="h-5 w-5" /> In Cart</> : <><ShoppingCart className="h-5 w-5" /> Add to Cart</>}
                </button>

                <div className="space-y-3 pt-5 border-t border-gray-100 mt-5">
                  {[
                    { icon: Shield, text: "NABL Accredited Lab" },
                    { icon: Home, text: "Free Home Collection" },
                    { icon: Clock, text: "Fast Report Delivery" },
                  ].map(({ icon: Icon, text }) => (
                    <div key={text} className="flex items-center gap-3 text-sm text-gray-600">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0"><Icon className="h-4 w-4 text-blue-600" /></div>
                      {text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
