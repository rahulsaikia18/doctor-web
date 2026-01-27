import React, { useState, useEffect, useRef } from "react";
import { Heart, ChevronLeft, ChevronRight } from "lucide-react";

function PopularPack() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef(null);

  const packages = [
    {
      id: "PL37A",
      title: "HEALTHKIND TOTAL PLUS",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl37a_3.jpg",
      profiles: "12 Profiles",
      tests: "15 Tests",
      parameters: "87 Parameters",
      gender: "Male, Female",
      originalPrice: "₹8525",
      discountedPrice: "₹2249",
      discount: "74%",
      link: "https://www.pathkindlabs.com/package/healthkind-total-plus",
    },
    {
      id: "PL101",
      title: "HEALTHKIND ADVANCE",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl101_3.jpg",
      profiles: "15 Profiles",
      tests: "19 Tests",
      parameters: "97 Parameters",
      gender: "Male, Female",
      originalPrice: "₹11915",
      discountedPrice: "₹4999",
      discount: "58%",
      link: "https://www.pathkindlabs.com/package/healthkind-advance",
    },
    {
      id: "PL102",
      title: "HEALTHKIND PLATINUM",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl102_3.jpg",
      profiles: "16 Profiles",
      tests: "21 Tests",
      parameters: "99 Parameters",
      gender: "Male, Female",
      originalPrice: "₹13855",
      discountedPrice: "₹5999",
      discount: "57%",
      link: "https://www.pathkindlabs.com/package/healthkind-platinum",
    },
    {
      id: "PL20",
      title: "HEALTHKIND COMPLETE",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl20_3.jpg",
      profiles: "13 Profiles",
      tests: "17 Tests",
      parameters: "92 Parameters",
      gender: "Male, Female",
      originalPrice: "₹10065",
      discountedPrice: "₹3299",
      discount: "67%",
      link: "https://www.pathkindlabs.com/package/healthkind-complete",
    },
    {
      id: "PL217",
      title: "HEALTHKIND LITE",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl217_3.jpg",
      profiles: "6 Profiles",
      tests: "9 Tests",
      parameters: "35 Parameters",
      gender: "Male, Female",
      originalPrice: "₹4735",
      discountedPrice: "₹1099",
      discount: "77%",
      link: "https://www.pathkindlabs.com/package/healthkind-lite",
    },
    {
      id: "PL218",
      title: "HEALTHKIND ACTIVE",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl218_3.jpg",
      profiles: "8 Profiles",
      tests: "11 Tests",
      parameters: "66 Parameters",
      gender: "Male, Female",
      originalPrice: "₹5535",
      discountedPrice: "₹1449",
      discount: "74%",
      link: "https://www.pathkindlabs.com/package/healthkind-active",
    },
    {
      id: "PL224",
      title: "HEALTHKIND MINI",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl224_3.jpg",
      profiles: "5 Profiles",
      tests: "8 Tests",
      parameters: "8 Parameters",
      gender: "Male, Female",
      originalPrice: "₹1075",
      discountedPrice: "₹499",
      discount: "54%",
      link: "https://www.pathkindlabs.com/package/healthkind-mini",
    },
    {
      id: "PL49",
      title: "HEALTHKIND SCREEN",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl49_3.jpg",
      profiles: "10 Profiles",
      tests: "22 Tests",
      parameters: "22 Parameters",
      gender: "Male, Female",
      originalPrice: "₹1905",
      discountedPrice: "₹899",
      discount: "53%",
      link: "https://www.pathkindlabs.com/package/healthkind-screen",
    },
    {
      id: "PL37",
      title: "HEALTHKIND TOTAL",
      image:
        "https://pathkindwebsiteprod.blob.core.windows.net/websiteprod/uploads/packages/pl371.jpg",
      profiles: "10 Profiles",
      tests: "13 Tests",
      parameters: "85 Parameters",
      gender: "Male, Female",
      originalPrice: "₹7365",
      discountedPrice: "₹1949",
      discount: "74%",
      link: "https://www.pathkindlabs.com/package/healthkind-total",
    },
  ];

  // Auto scroll effect
  useEffect(() => {
    if (isPaused) return;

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
  }, [isPaused, packages.length]);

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
    window.open(link, "_blank");
  };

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
