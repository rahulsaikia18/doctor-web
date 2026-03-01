import React, { useState, useEffect } from "react";
import Layout from "../../Layout/Layout";
import packageApi from "../../services/packageApi";
import { AppUrl } from "../../lib/AppUrl";

const Packs = () => {
  const [packages, setPackages] = useState([]);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sample categories (you can fetch these from API too)
  const categories = [
    {
      id: "all",
      name: "All Packages",
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/All-icon.png",
    },
    {
      id: "bone",
      name: "Bone Health",
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/bone.png",
    },
    {
      id: "liver",
      name: "Liver Health",
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Liver.png",
    },
    {
      id: "kidney",
      name: "Kidney Health",
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/Kidney.png",
    },
    {
      id: "thyroid",
      name: "Thyroid Health",
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/thyroid.png",
    },
    {
      id: "heart",
      name: "Heart Health",
      icon: "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/conditions_organs/heart.png",
    },
  ];
  const FALLBACK_IMAGE = "https://via.placeholder.com/400x300?text=No+Image";

  const handleImageError = (e) => {
    e.currentTarget.onerror = null; // 🔥 stops infinite loop
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  // Fetch packages on component mount
  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const response = await packageApi.getAllPackages();

      if (response.success) {
        // Format packages for display
        const formattedPackages = response.packages.map((pkg) => ({
          id: pkg._id,
          name: pkg.name,
          image: pkg.image
            ? `${AppUrl}${pkg.image}`
            : "/no-image.png",
          profiles: pkg.profiles || 0,
          tests: pkg.testCount || 0,
          parameters: pkg.parameterCount || 0,
          mrp: pkg.originalPrice || 0,
          price: pkg.price || 0,
          discount:
            pkg.originalPrice && pkg.price
              ? Math.round(
                  ((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100,
                )
              : 0,
          category: pkg.category?.toLowerCase() || "general",
          description: pkg.description,
        }));
        console.log("Fetched packages:", formattedPackages);
        setPackages(formattedPackages);
      } else {
        setError("Failed to load packages");
      }
    } catch (err) {
      console.error("Error fetching packages:", err);
      setError("Error loading packages. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Filter packages based on selected category and search term
  const filteredPacks = packages.filter((pack) => {
    const matchesCategory = filter === "all" || pack.category === filter;
    const matchesSearch =
      searchTerm === "" ||
      pack.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pack.description &&
        pack.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleBuyNow = (pack) => {
    // Navigate to package detail page or open booking modal
    window.location.href = `/package/${pack.id}`;
  };

  // Loading state
  if (loading) {
    return (
      <Layout>
        <div className="px-4 sm:px-6 lg:px-8 xl:px-12 max-w-7xl mx-auto">
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </Layout>
    );
  }

  // Error state
  if (error) {
    return (
      <Layout>
        <div className="px-4 sm:px-6 lg:px-8 xl:px-12 max-w-7xl mx-auto">
          <div className="text-center py-16">
            <div className="text-red-600 text-6xl mb-6">
              <i className="fa fa-exclamation-triangle"></i>
            </div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-3">
              {error}
            </h3>
            <button
              onClick={fetchPackages}
              className="mt-4 px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold shadow-md"
            >
              Retry
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Main container with side padding */}
      <div className="px-4 sm:px-6 lg:px-8 xl:px-12 max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6 pt-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span className="hover:text-blue-600 cursor-pointer">Home</span>
            <span className="fa fa-angle-right"></span>
            <span className="text-gray-800 font-medium">Health Packages</span>
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Comprehensive Health Packages
          </h1>
          <p className="text-gray-600 text-lg max-w-3xl">
            Choose from our wide range of health checkup packages designed for
            your specific needs
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-2xl">
            <input
              type="text"
              placeholder="Search for health packages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            />
            <i className="fa fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          </div>
        </div>

        {/* Category Filter Section */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Filter by Health Category
          </h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setFilter(category.id)}
                className={`
                  flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-200
                  ${
                    filter === category.id
                      ? "bg-blue-600 text-white shadow-lg transform scale-[1.02]"
                      : "bg-white text-gray-700 border border-gray-200 hover:border-blue-300 hover:shadow-md"
                  }
                `}
              >
                <img
                  src={category.icon}
                  alt={category.name}
                  className="w-6 h-6 object-contain"
                  onError={(e) => {
                    e.target.src = "/images/default-category.png";
                  }}
                />
                <span className="font-medium whitespace-nowrap">
                  {category.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 px-2">
          <p className="text-gray-600">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {filteredPacks.length}
            </span>{" "}
            packages
            {filter !== "all" && (
              <span>
                {" "}
                in{" "}
                <span className="font-semibold text-blue-600">
                  {categories.find((c) => c.id === filter)?.name}
                </span>
              </span>
            )}
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12">
          {filteredPacks.map((pack) => (
            <div
              key={pack.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group"
            >
              {/* Package Image with Badge */}
              <div className="relative h-52 overflow-hidden">
                <img
                  src={pack.image}
                  alt={pack.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  onError={(e) => handleImageError(e, pack.image)}
                />
                <div className="absolute top-4 right-4">
                  <span className="bg-red-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                    {pack.discount}% OFF
                  </span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>

              {/* Package Details */}
              <div className="p-6">
                {/* Package Name */}
                <h3 className="text-xl font-bold text-gray-900 mb-4 line-clamp-1">
                  {pack.name}
                </h3>

                {/* Package Stats */}
                <div className="mb-5">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-700">
                        {pack.profiles}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">Profiles</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-700">
                        {pack.tests}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">Tests</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-700">
                        {pack.parameters}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        Parameters
                      </div>
                    </div>
                  </div>

                  {/* Price Display */}
                  <div className="flex items-baseline justify-between mb-6">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <del className="text-gray-400 text-sm">
                          ₹{pack.mrp.toLocaleString()}
                        </del>
                        <div className="text-2xl font-bold text-blue-600">
                          ₹{pack.price.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-green-600 font-semibold text-sm mt-1">
                        Save ₹{(pack.mrp - pack.price).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Single Action Button */}
                <button
                  onClick={() => handleBuyNow(pack)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3.5 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl active:scale-[0.98]"
                >
                  Buy Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPacks.length === 0 && (
          <div className="text-center py-16 px-4 my-8 bg-gray-50 rounded-2xl">
            <div className="text-gray-400 text-6xl mb-6">
              <i className="fa fa-search"></i>
            </div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-3">
              No packages found
            </h3>
            <p className="text-gray-500 text-lg max-w-md mx-auto mb-6">
              Try adjusting your search or filter to find what you're looking
              for.
            </p>
            <button
              onClick={() => {
                setFilter("all");
                setSearchTerm("");
              }}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold shadow-md"
            >
              View All Packages
            </button>
          </div>
        )}

        {/* Footer Note */}
        <div className="text-center mt-12 pt-8 border-t border-gray-200">
          <div className="inline-flex items-center gap-2 text-gray-500">
            <i className="fa fa-shield text-blue-500"></i>
            <p className="text-sm">
              All tests conducted in NABL accredited labs
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Packs;
