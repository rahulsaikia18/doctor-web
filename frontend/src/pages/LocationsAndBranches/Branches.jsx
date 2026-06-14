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
  const navigate = useNavigate();

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoading(true); setError(null);
      const res = await publicApi.getBranches();
      if (res.success) {
        setBranches(res.branches || []);
      } else {
        setError("Failed to load branches");
      }
    } catch {
      setError("Unable to load branches. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-white">

        {/* Hero */}
        <div className="bg-white pt-10 pb-16 border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#00008B] mb-4">
              Our Branches & Collection Centers
            </h1>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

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
          ) : branches.length === 0 ? (
            <div className="text-center py-32 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <Building2 className="h-20 w-20 text-gray-200 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-400 mb-2">
                No branches found
              </h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {branches.map((branch) => (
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
                      {(branch.contactNumber || branch.phone) && (
                        <div className="flex items-center gap-2.5">
                          <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                          <a
                            href={`tel:${branch.contactNumber || branch.phone}`}
                            className="text-blue-600 text-sm font-semibold hover:text-blue-700 transition-colors"
                          >
                            {branch.contactNumber || branch.phone}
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
                      onClick={() => (branch.contactNumber || branch.phone) && window.open(`tel:${branch.contactNumber || branch.phone}`)}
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
