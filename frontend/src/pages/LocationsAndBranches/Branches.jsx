import React, { useState, useEffect } from "react";
import Layout from "../../Layout/Layout";
import publicApi from "../../services/publicApi";
import {
  MapPin, Phone, Mail, Clock, Search, Building2, Home,
  ChevronRight, Loader2, AlertCircle, Navigation, CheckCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoading(true); setError(null);
      const res = await publicApi.getBranches();
      if (res.success) {
        setBranches((res.branches || []).filter(b => b.isActive));
      } else {
        setError("Failed to load branches");
      }
    } catch {
      setError("Unable to load branches. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = branches.filter(b => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.name?.toLowerCase().includes(q) ||
      b.city?.toLowerCase().includes(q) ||
      b.state?.toLowerCase().includes(q) ||
      b.location?.toLowerCase().includes(q)
    );
  });

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/20">

        {/* Hero */}
        <div className="relative bg-gradient-to-r from-blue-800 via-blue-700 to-indigo-800 pt-10 pb-16 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 right-20 w-72 h-72 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-10 w-64 h-64 bg-blue-300 rounded-full blur-3xl" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-blue-200 text-sm mb-6">
              <button onClick={() => navigate("/")} className="hover:text-white flex items-center gap-1">
                <Home className="h-3.5 w-3.5" /> Home
              </button>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-white font-semibold">Our Branches</span>
            </nav>

            <div className="flex flex-col lg:flex-row lg:items-center gap-8">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 text-blue-100 text-sm font-semibold mb-4">
                  <MapPin className="h-4 w-4" /> Dupleix Diagnostic Network
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
                  Our Branches &<br />
                  <span className="text-blue-300">Collection Centers</span>
                </h1>
                <p className="text-blue-100 text-lg max-w-xl mb-8">
                  Find the nearest Dupleix Diagnostic Center to you. We're expanding across Eastern India to make quality diagnostics accessible for everyone.
                </p>

                {/* Search */}
                <div className="relative max-w-lg">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by city, state or area..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white shadow-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-400 font-medium"
                  />
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4 lg:w-56">
                {[
                  { value: `${branches.length}+`, label: "Active Centers" },
                  { value: "6+", label: "Cities Covered" },
                  { value: "NABL", label: "Accredited" },
                  { value: "7AM", label: "Opens Daily" },
                ].map(({ value, label }) => (
                  <div key={label} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center">
                    <p className="text-2xl font-extrabold text-white">{value}</p>
                    <p className="text-blue-200 text-xs font-semibold mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Results Count */}
          {!loading && !error && (
            <div className="flex items-center justify-between mb-8">
              <p className="text-gray-500 font-medium">
                Showing <span className="font-bold text-gray-900">{filtered.length}</span> branch{filtered.length !== 1 ? 'es' : ''}
                {search && <span className="text-blue-600"> for "{search}"</span>}
              </p>
              {search && (
                <button onClick={() => setSearch("")} className="text-sm text-blue-600 hover:text-blue-700 font-semibold">
                  Clear Search
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-32">
              <div className="text-center">
                <Loader2 className="h-14 w-14 text-blue-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Loading branches...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-32">
              <AlertCircle className="h-14 w-14 text-red-400 mx-auto mb-4" />
              <p className="text-red-500 font-semibold text-lg mb-4">{error}</p>
              <button onClick={fetchBranches} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg">
                Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-32 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <Building2 className="h-20 w-20 text-gray-200 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-400 mb-2">
                {branches.length === 0 ? "No branches available yet" : "No branches found"}
              </h3>
              <p className="text-gray-400 mb-6">
                {branches.length === 0
                  ? "We're expanding soon. Check back later!"
                  : "Try a different search term"}
              </p>
              {search && (
                <button onClick={() => setSearch("")} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg">
                  View All Branches
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((branch) => (
                <div
                  key={branch._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col"
                >
                  {/* Color accent top bar */}
                  <div className="h-1.5 bg-gradient-to-r from-blue-500 to-indigo-500" />

                  <div className="p-6 flex flex-col flex-1">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0 border border-blue-100 group-hover:bg-blue-600 transition-colors">
                          <Building2 className="h-6 w-6 text-blue-600 group-hover:text-white transition-colors" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg leading-snug">{branch.name}</h3>
                          <p className="text-blue-600 font-semibold text-sm">
                            {branch.city}{branch.state ? `, ${branch.state}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="flex items-center gap-1 bg-green-50 border border-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                        Open
                      </span>
                    </div>

                    {/* Details */}
                    <div className="space-y-2.5 flex-1">
                      {branch.address && (
                        <div className="flex items-start gap-2.5">
                          <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-600 text-sm leading-relaxed">
                            {branch.address}{branch.pincode ? ` — ${branch.pincode}` : ""}
                          </span>
                        </div>
                      )}
                      {branch.location && branch.location !== branch.address && (
                        <div className="flex items-start gap-2.5">
                          <Navigation className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-600 text-sm">{branch.location}</span>
                        </div>
                      )}
                      {branch.contactNumber && (
                        <div className="flex items-center gap-2.5">
                          <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                          <a
                            href={`tel:${branch.contactNumber}`}
                            className="text-blue-600 text-sm font-semibold hover:text-blue-700 transition-colors"
                          >
                            {branch.contactNumber}
                          </a>
                        </div>
                      )}
                      {branch.email && (
                        <div className="flex items-center gap-2.5">
                          <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                          <a
                            href={`mailto:${branch.email}`}
                            className="text-gray-600 text-sm hover:text-blue-600 transition-colors truncate"
                          >
                            {branch.email}
                          </a>
                        </div>
                      )}
                      {branch.timing && (
                        <div className="flex items-center gap-2.5">
                          <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                          <span className="text-gray-600 text-sm font-medium">{branch.timing}</span>
                        </div>
                      )}
                    </div>

                    {/* Features */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex flex-wrap gap-2">
                        {["NABL Accredited", "Home Collection", "Digital Reports"].map(feat => (
                          <span key={feat} className="flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full">
                            <CheckCircle className="h-3 w-3 text-green-500" /> {feat}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* CTA */}
                    <button
                      onClick={() => branch.contactNumber && window.open(`tel:${branch.contactNumber}`)}
                      className="mt-4 w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Phone className="h-4 w-4" /> Call This Branch
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Trust Section */}
          <div className="mt-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 md:p-12 text-center">
            <h3 className="text-2xl md:text-3xl font-extrabold text-white mb-4">
              Can't Find a Branch Near You?
            </h3>
            <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
              We offer free home sample collection! Book a test online and our trained phlebotomist will visit your doorstep.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/tests')}
                className="px-8 py-4 bg-white text-blue-700 font-bold rounded-2xl hover:bg-blue-50 transition-colors shadow-lg"
              >
                Book a Test
              </button>
              <button
                onClick={() => navigate('/packages')}
                className="px-8 py-4 bg-white/10 backdrop-blur-md text-white font-bold rounded-2xl hover:bg-white/20 transition-colors border border-white/30"
              >
                View Packages
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
