import React, { useState, useEffect, useRef } from "react";
import { Heart, ChevronLeft, ChevronRight } from "lucide-react";
import packageApi from "../../services/packageApi";
import { useNavigate } from 'react-router-dom';

function PopularPack() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const scrollContainerRef = useRef(null);
  const [failedImages, setFailedImages] = useState(new Set());

  const navigate = useNavigate();

  // Fetch popular packages on component mount
  useEffect(() => {
    fetchPopularPackages();
  }, []);

  const fetchPopularPackages = async () => {
    try {
      setLoading(true);
      console.log('Fetching popular packages...');
      const response = await packageApi.getPopularPackages(12);
      console.log('API Response:', response);
      
      if (response.success) {
        console.log('Packages received:', response.packages);
        // Log image URLs for debugging
        response.packages.forEach((pkg, index) => {
          console.log(`Package ${index + 1}:`, {
            title: pkg.title,
            image: pkg.image
          });
        });
        setPackages(response.packages || []);
      } else {
        console.error('API returned error:', response);
        setError('Failed to load packages');
      }
    } catch (err) {
      console.error('Error fetching packages:', err);
      setError('Error loading packages. Please try again.');
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  // Auto scroll effect
  useEffect(() => {
    if (isPaused || loading || packages.length === 0) return;

    const interval = setInterval(() => {
      if (window.innerWidth < 768) {
        // Mobile: move one card at a time
        setCurrentIndex((prev) => (prev + 1) % packages.length);
      } else {
        // Desktop: scroll horizontally
        if (scrollContainerRef.current) {
          const container = scrollContainerRef.current;
          const scrollAmount = container.clientWidth * 0.8;
          const maxScroll = container.scrollWidth - container.clientWidth;

          if (container.scrollLeft >= maxScroll - 10) {
            container.scrollTo({ left: 0, behavior: "smooth" });
          } else {
            container.scrollBy({ left: scrollAmount, behavior: "smooth" });
          }
        }
      }
    }, 3000); // Auto scroll every 3 seconds

    return () => clearInterval(interval);
  }, [isPaused, packages.length, loading]);

  const scrollLeft = () => {
    if (window.innerWidth < 768) {
      setCurrentIndex((prev) => (prev - 1 + packages.length) % packages.length);
    } else if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -400,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (window.innerWidth < 768) {
      setCurrentIndex((prev) => (prev + 1) % packages.length);
    } else if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 400,
        behavior: "smooth",
      });
    }
  };

  const handleBookNow = (link) => {
    const packageId = link.split('/').pop(); // extract ID from link
    navigate(`/package/${packageId}/book`);
  };

  const handleImageError = (e, imageUrl) => {
    console.log('Image failed to load:', imageUrl);
    
    // Prevent infinite loop - only set fallback once per image
    if (failedImages.has(imageUrl)) {
      return;
    }
    
    setFailedImages(prev => new Set(prev).add(imageUrl));
    
    // Use a placeholder service or local fallback
    const packageTitle = e.target.alt || 'Package';
    const encodedTitle = encodeURIComponent(packageTitle.substring(0, 20));
    e.target.src = `https://via.placeholder.com/400x300/3b82f6/ffffff?text=${encodedTitle}`;
  };

  // Loading state
  if (loading) {
    return (
      <section className="py-10 bg-gray-50 mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Popular Health Packages
            </h2>
            <p className="text-gray-600">
              Loading packages...
            </p>
          </div>
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="py-10 bg-gray-50 mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Popular Health Packages
            </h2>
            <p className="text-red-600">
              {error}
            </p>
            <button
              onClick={fetchPopularPackages}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  // No packages state
  if (packages.length === 0) {
    return (
      <section className="py-10 bg-gray-50 mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Popular Health Packages
            </h2>
            <p className="text-gray-600">
              No popular packages available at the moment.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Mobile view - show one card at a time
  if (window.innerWidth < 768) {
    const currentPackage = packages[currentIndex];

    return (
      <section className="py-10 bg-gray-50 mt-20">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Popular Health Packages
            </h2>
            <p className="text-gray-600">
              Choose from our best-selling health checkup packages
            </p>
          </div>

          {/* Mobile Carousel */}
          <div className="relative">
            {/* Current Package Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mx-auto max-w-sm">
              {/* Image */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={currentPackage.image}
                  alt={currentPackage.title}
                  className="w-full h-full object-cover"
                  onError={(e) => handleImageError(e, currentPackage.image)}
                />
                {/* Discount Badge */}
                <div className="absolute top-4 left-4">
                  <span className="bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                    {currentPackage.discount} OFF
                  </span>
                </div>
                {/* Wishlist Button */}
                <button className="absolute top-4 right-4 w-9 h-9 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all">
                  <Heart className="h-4.5 w-4.5 text-gray-600" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-1">
                  {currentPackage.title}
                </h3>

                {/* Package Details */}
                <div className="space-y-3 mb-5">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-full">
                      {currentPackage.profiles}
                    </span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-full">
                      {currentPackage.tests}
                    </span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-full">
                      {currentPackage.parameters}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Gender:</span>{" "}
                    {currentPackage.gender}
                  </div>
                </div>

                {/* Pricing */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-2xl font-bold text-blue-900">
                        {currentPackage.discountedPrice}
                      </span>
                      <del className="text-gray-500 text-sm">
                        {currentPackage.originalPrice}
                      </del>
                    </div>
                    <div className="text-sm font-semibold text-green-600 mt-1">
                      Save {currentPackage.discount}
                    </div>
                  </div>
                </div>

                {/* Book Now Button */}
                <button
                  onClick={() => handleBookNow(currentPackage.link)}
                  className="w-full py-3.5 bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950 text-white font-semibold rounded-lg transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  Book Now
                </button>
              </div>
            </div>

            {/* Navigation Controls for Mobile */}
            <div className="flex items-center justify-center space-x-4 mt-8">
              <button
                onClick={scrollLeft}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="w-12 h-12 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-md"
                aria-label="Previous package"
              >
                <ChevronLeft className="h-6 w-6 text-gray-600" />
              </button>

              {/* Indicator Dots */}
              <div className="flex space-x-2">
                {packages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      index === currentIndex
                        ? "bg-blue-600 w-8"
                        : "bg-gray-300 hover:bg-gray-400"
                    }`}
                    aria-label={`Go to package ${index + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={scrollRight}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="w-12 h-12 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-md"
                aria-label="Next package"
              >
                <ChevronRight className="h-6 w-6 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Desktop view - horizontal scrolling
  return (
    <section
      className="py-12 bg-gray-50"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Popular Health Packages
            </h2>
            <p className="text-gray-600">
              Choose from our best-selling health checkup packages
            </p>
          </div>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <div className="flex space-x-2">
              <button
                onClick={scrollLeft}
                className="w-10 h-10 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
              <button
                onClick={scrollRight}
                className="w-10 h-10 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
                aria-label="Scroll right"
              >
                <ChevronRight className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Scrolling Container for Desktop */}
        <div className="relative">
          <div
            ref={scrollContainerRef}
            className="flex overflow-x-auto scrollbar-hide space-x-6 pb-6"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex-shrink-0 w-80 bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 border border-gray-100 overflow-hidden"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    onError={(e) => handleImageError(e, pkg.image)}
                  />
                  {/* Discount Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="bg-red-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      {pkg.discount} OFF
                    </span>
                  </div>
                  {/* Wishlist Button */}
                  <button className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all">
                    <Heart className="h-4 w-4 text-gray-600" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5">
                  {/* Title */}
                  <h3 className="text-lg font-bold text-gray-900 mb-3 hover:text-blue-600 transition-colors cursor-pointer line-clamp-1">
                    {pkg.title}
                  </h3>

                  {/* Package Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="font-medium">{pkg.profiles}</span>
                      <span className="mx-2">•</span>
                      <span className="font-medium">{pkg.tests}</span>
                      <span className="mx-2">•</span>
                      <span className="font-medium">{pkg.parameters}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Gender:</span> {pkg.gender}
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-2xl font-bold text-blue-900">
                          {pkg.discountedPrice}
                        </span>
                        <del className="text-gray-500 text-sm">
                          {pkg.originalPrice}
                        </del>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-green-600">
                        Save {pkg.discount}
                      </div>
                    </div>
                  </div>

                  {/* Book Now Button */}
                  <button
                    onClick={() => handleBookNow(pkg.link)}
                    className="w-full py-3 bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-[1.02] shadow-md hover:shadow-lg"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Custom CSS to hide scrollbar */}
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </section>
  );
}

export default PopularPack;