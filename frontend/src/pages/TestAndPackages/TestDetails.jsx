import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FlaskConical, ShoppingCart, Clock, Shield, Home, CheckCircle,
  ChevronLeft, Star, AlertCircle, Loader2, Info, List
} from "lucide-react";
import Layout from "../../Layout/Layout";
import api from "../../services/api";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";
import { openAuthModal } from "../../redux/slices/authSlice";
import toast from "react-hot-toast";

export default function TestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const cartItems = useSelector(s => s.cart.items);

  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/public/tests/${id}`);
        if (res.data.success) setTest(res.data.test);
        else setError("Test not found");
      } catch {
        setError("Failed to load test details");
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [id]);

  const isInCart = cartItems.some(i => i.id === id && i.type === "test");

  const handleAddToCart = () => {
    if (!isAuthenticated) { dispatch(openAuthModal()); toast.error("Please sign in to add to cart"); return; }
    dispatch(addToCart({ id: test.id, type: "test", name: test.title, price: test.price, image: test.image }));
    setAdded(true);
    toast.success(`${test.title} added to cart!`);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return (
    <Layout>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center"><Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" /><p className="text-gray-500">Loading test details...</p></div>
      </div>
    </Layout>
  );

  if (error || !test) return (
    <Layout>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Test Not Found</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button onClick={() => navigate("/tests")} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">Browse Tests</button>
        </div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <button onClick={() => navigate("/tests")} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors">
              <ChevronLeft className="h-4 w-4" /> Back to Tests
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                    {test.image
                      ? <img src={test.image} alt={test.title} className="h-16 w-16 object-contain" onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }} />
                      : null}
                    <FlaskConical className={`h-12 w-12 text-blue-500 ${test.image ? "hidden" : "block"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">{test.category}</span>
                      {test.isPopular && <span className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full flex items-center gap-1"><Star className="h-3 w-3 fill-amber-500" /> Popular</span>}
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{test.title}</h1>
                    {test.description && <p className="text-gray-500 text-base leading-relaxed">{test.description}</p>}
                  </div>
                </div>
              </div>

              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Sample Type", value: test.sampleType || "Blood", icon: FlaskConical, color: "blue" },
                  { label: "Report Time", value: test.reportTime || "24 hours", icon: Clock, color: "green" },
                  { label: "Parameters", value: `${test.numberOfParameters || 0}`, icon: List, color: "purple" },
                  { label: "Preparation", value: `${test.preparationTime || 0}h`, icon: Info, color: "orange" },
                ].map(item => (
                  <div key={item.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 text-center">
                    <div className={`w-10 h-10 bg-${item.color}-50 rounded-xl flex items-center justify-center mx-auto mb-2`}>
                      <item.icon className={`h-5 w-5 text-${item.color}-600`} />
                    </div>
                    <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
                    <p className="font-bold text-gray-900 text-sm">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Instructions */}
              {test.preparationInstructions && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Info className="h-5 w-5 text-blue-500" /> Preparation Instructions</h2>
                  <p className="text-gray-600 leading-relaxed">{test.preparationInstructions}</p>
                </div>
              )}

              {/* Inclusions / Exclusions */}
              {(test.inclusions?.length > 0 || test.exclusions?.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {test.inclusions?.length > 0 && (
                    <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
                      <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2"><CheckCircle className="h-5 w-5" /> Inclusions</h3>
                      <ul className="space-y-1.5">
                        {test.inclusions.map((item, i) => <li key={i} className="text-green-700 text-sm flex items-start gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-green-500 flex-shrink-0" />{item}</li>)}
                      </ul>
                    </div>
                  )}
                  {test.exclusions?.length > 0 && (
                    <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
                      <h3 className="font-bold text-red-800 mb-3 flex items-center gap-2"><AlertCircle className="h-5 w-5" /> Exclusions</h3>
                      <ul className="space-y-1.5">
                        {test.exclusions.map((item, i) => <li key={i} className="text-red-700 text-sm flex items-start gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-red-500 flex-shrink-0" />{item}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Parameters Table */}
              {test.parameters?.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Parameters ({test.parameters.length})</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          {["Parameter", "Normal Range", "Unit", "Method"].map(h => (
                            <th key={h} className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {test.parameters.map((param, i) => (
                          <tr key={i} className="hover:bg-gray-50 transition-colors">
                            <td className="px-5 py-3 font-medium text-gray-900">{param.name}</td>
                            <td className="px-5 py-3 text-gray-600">{param.normalRange || "—"}</td>
                            <td className="px-5 py-3 text-gray-600">{param.unit || "—"}</td>
                            <td className="px-5 py-3 text-gray-600">{param.method || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-32">
                <div className="mb-4">
                  {test.discountPercentage > 0 && (
                    <div className="flex items-center gap-2 mb-1">
                      <del className="text-gray-400 text-sm">₹{(test.originalPrice || 0).toLocaleString("en-IN")}</del>
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">{test.discountPercentage}% OFF</span>
                    </div>
                  )}
                  <p className="text-3xl font-extrabold text-blue-600">₹{(test.price || 0).toLocaleString("en-IN")}</p>
                  {test.discountPercentage > 0 && (
                    <p className="text-green-600 text-sm font-semibold mt-1">You save ₹{(test.savings || 0).toLocaleString("en-IN")}</p>
                  )}
                </div>

                <button onClick={handleAddToCart}
                  className={`w-full py-3.5 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all mb-3 ${added || isInCart ? "bg-green-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30 hover:shadow-xl"}`}>
                  {added ? <><CheckCircle className="h-5 w-5" /> Added to Cart!</> : isInCart ? <><CheckCircle className="h-5 w-5" /> In Cart</> : <><ShoppingCart className="h-5 w-5" /> Add to Cart</>}
                </button>

                <div className="space-y-3 pt-4 border-t border-gray-100 mt-4">
                  {[
                    { icon: Shield, text: "NABL Accredited Lab" },
                    { icon: Home, text: "Free Home Collection" },
                    { icon: Clock, text: `Results in ${test.reportTime || "24 hours"}` },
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

          {/* Related Tests */}
          {test.relatedTests?.length > 0 && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Tests</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {test.relatedTests.map(t => (
                  <button key={t.id} onClick={() => navigate(`/tests/${t.id}`)}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 text-left hover:shadow-md hover:-translate-y-0.5 transition-all">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                      <FlaskConical className="h-5 w-5 text-blue-500" />
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 mb-2">{t.title}</h3>
                    <p className="text-blue-600 font-bold text-sm">₹{(t.price || 0).toLocaleString("en-IN")}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
