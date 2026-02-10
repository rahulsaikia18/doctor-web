// src/components/home/BookTest.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Stethoscope, Clock, Shield, ChevronLeft, ChevronRight, Activity, Loader2 } from 'lucide-react';
import { testApi } from '../../services/testApi';
import { useNavigate } from 'react-router-dom';

function BookTest() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tests, setTests] = useState([]);
  const [error, setError] = useState(null);
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();

  // Fetch popular tests from backend
  useEffect(() => {
    fetchPopularTests();
  }, []);

  const fetchPopularTests = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await testApi.public.getPopularTests(12);
      
      if (response.success) {
        setTests(response.tests);
      } else {
        setError('Failed to load popular tests');
      }
    } catch (err) {
      console.error('Error fetching popular tests:', err);
      setError('Unable to load tests. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Auto scroll effect - every 4 seconds
  useEffect(() => {
    if (isPaused || loading || tests.length === 0) return;

    const interval = setInterval(() => {
      if (window.innerWidth < 768) {
        // Mobile: move one card at a time
        setCurrentIndex((prev) => (prev + 1) % tests.length);
      } else {
        // Desktop: scroll horizontally
        if (scrollContainerRef.current) {
          const container = scrollContainerRef.current;
          const scrollAmount = 350; // Card width + gap
          const maxScroll = container.scrollWidth - container.clientWidth;
          
          if (container.scrollLeft >= maxScroll - 10) {
            container.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
          }
        }
      }
    }, 4000); // Auto scroll every 4 seconds

    return () => clearInterval(interval);
  }, [isPaused, tests.length, loading]);

  const scrollLeft = () => {
    if (window.innerWidth < 768) {
      setCurrentIndex((prev) => (prev - 1 + tests.length) % tests.length);
    } else if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -350,
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (window.innerWidth < 768) {
      setCurrentIndex((prev) => (prev + 1) % tests.length);
    } else if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 350,
        behavior: 'smooth'
      });
    }
  };

  const handleBookNow = (test) => {
    // Navigate to test details page with slug
    navigate(`/tests/${test.id}/${test.title.toLowerCase().replace(/\s+/g, '-')}`);
  };

  const handleViewAllTests = () => {
    navigate('/tests');
  };

  // Get category color
  const getCategoryColor = (category) => {
    const colors = {
      'Blood Test': 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      'Thyroid Test': 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
      'Liver Function': 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
      'Kidney Function': 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      'Diabetes Screening': 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
      'Heart Health': 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      'Vitamin Test': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
      'Hormone Test': 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300',
      'Cancer Screening': 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300',
      'Allergy Test': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300',
      'STD Test': 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      'Genetic Test': 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      'General Test': 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
    };
    
    // Find matching color
    for (const [key, color] of Object.entries(colors)) {
      if (category.toLowerCase().includes(key.toLowerCase())) {
        return color;
      }
    }
    
    return 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300';
  };

  // Format Indian currency
  const formatIndianRupee = (amount) => {
    if (!amount) return '₹0';
    return '₹' + amount.toLocaleString('en-IN');
  };

  // Loading state
  if (loading) {
    return (
      <section className="py-12 bg-gradient-to-b from-white to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Activity className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                Book Diagnostic Tests
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Get accurate diagnostic tests from NABL accredited labs with home collection facility
            </p>
          </div>
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600 dark:text-gray-300">Loading tests...</span>
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="py-12 bg-gradient-to-b from-white to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Activity className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                Book Diagnostic Tests
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Get accurate diagnostic tests from NABL accredited labs with home collection facility
            </p>
          </div>
          <div className="text-center py-12">
            <div className="text-red-500 mb-4">{error}</div>
            <button
              onClick={fetchPopularTests}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  // No tests state
  if (tests.length === 0) {
    return (
      <section className="py-12 bg-gradient-to-b from-white to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Activity className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                Book Diagnostic Tests
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Get accurate diagnostic tests from NABL accredited labs with home collection facility
            </p>
          </div>
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No popular tests available at the moment.</p>
            <button
              onClick={handleViewAllTests}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              View All Tests
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Mobile view - show one card at a time
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    const currentTest = tests[currentIndex];
    
    return (
      <section className="py-12 bg-gradient-to-b from-white to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Activity className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                Book Diagnostic Tests
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Get accurate diagnostic tests from NABL accredited labs with home collection facility
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
              <Stethoscope className="h-6 w-6 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">Expert Doctors</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
              <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">Same Day Reports</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
              <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">NABL Accredited</div>
            </div>
          </div>

          {/* Mobile Carousel */}
          <div className="relative">
            {/* Current Test Card */}
            <div 
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden mx-auto max-w-sm"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="p-6">
                {/* Category Badge */}
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getCategoryColor(currentTest.category)}`}>
                    {currentTest.category}
                  </span>
                  {currentTest.discountPercentage > 0 && (
                    <div className="text-xs font-medium text-green-600 dark:text-green-400">
                      {currentTest.discountPercentage}% OFF
                    </div>
                  )}
                </div>

                {/* Test Image */}
                {currentTest.image && (
                  <div className="mb-4 h-40 w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                    <img 
                      src={currentTest.image} 
                      alt={currentTest.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.classList.add('flex', 'items-center', 'justify-center');
                        e.target.parentElement.innerHTML = '<Activity className="h-12 w-12 text-blue-600 dark:text-blue-400" />';
                      }}
                    />
                  </div>
                )}

                {/* Test Title */}
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 line-clamp-2">
                  {currentTest.title}
                </h3>

                {/* Test Details */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mr-3">
                      <Activity className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        {currentTest.parameters}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Comprehensive Analysis</div>
                    </div>
                  </div>
                </div>

                {/* Pricing */}
                <div className="mb-6">
                  <div className="flex items-baseline space-x-3">
                    <span className="text-3xl font-bold text-blue-900 dark:text-blue-300">
                      {formatIndianRupee(currentTest.discountedPrice)}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">per test</span>
                  </div>
                  {currentTest.discountPercentage > 0 && (
                    <div className="mt-2">
                      <span className="text-sm text-gray-500 dark:text-gray-400 line-through mr-2">
                        {formatIndianRupee(currentTest.originalPrice)}
                      </span>
                      <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                        Save {currentTest.discountPercentage}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Book Now Button */}
                <button
                  onClick={() => handleBookNow(currentTest)}
                  className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-semibold rounded-lg transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  Book Test Now
                </button>
              </div>
            </div>

            {/* Navigation Controls for Mobile */}
            <div className="flex items-center justify-center space-x-6 mt-8">
              <button
                onClick={scrollLeft}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="w-12 h-12 rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-lg"
                aria-label="Previous test"
              >
                <ChevronLeft className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              </button>
              
              {/* Indicator Dots */}
              <div className="flex space-x-2">
                {tests.slice(0, Math.min(5, tests.length)).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      index === currentIndex 
                        ? 'bg-blue-600 w-8' 
                        : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                    }`}
                    aria-label={`Go to test ${index + 1}`}
                  />
                ))}
              </div>
              
              <button
                onClick={scrollRight}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="w-12 h-12 rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-lg"
                aria-label="Next test"
              >
                <ChevronRight className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>

          {/* View All Button */}
          <div className="text-center mt-10">
            <button 
              onClick={handleViewAllTests}
              className="px-8 py-3.5 bg-white dark:bg-gray-800 border-2 border-blue-700 dark:border-blue-500 text-blue-700 dark:text-blue-400 font-semibold rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-300 shadow-sm"
            >
              View All Tests
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Desktop view - horizontal scrolling
  return (
    <section 
      className="py-16 bg-gradient-to-b from-white to-blue-50 dark:from-gray-900 dark:to-gray-800"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Activity className="h-10 w-10 text-blue-600 dark:text-blue-400" />
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Book Diagnostic Tests
            </h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-lg">
            Get accurate diagnostic tests from NABL accredited labs with home collection facility
          </p>
        </div>

        {/* Features */}
        <div className="flex justify-center space-x-6 mb-12">
          <div className="flex items-center space-x-3 bg-white dark:bg-gray-800 px-6 py-4 rounded-xl shadow-sm">
            <Stethoscope className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <div>
              <div className="font-semibold text-gray-900 dark:text-white">Expert Doctors</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Certified professionals</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-white dark:bg-gray-800 px-6 py-4 rounded-xl shadow-sm">
            <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <div>
              <div className="font-semibold text-gray-900 dark:text-white">Same Day Reports</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Quick results</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-white dark:bg-gray-800 px-6 py-4 rounded-xl shadow-sm">
            <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <div>
              <div className="font-semibold text-gray-900 dark:text-white">NABL Accredited</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Quality assured</div>
            </div>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
              Popular Diagnostic Tests
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {tests.length} tests available
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={scrollLeft}
              className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button
              onClick={scrollRight}
              className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Horizontal Scrolling Container for Desktop */}
        <div className="relative">
          <div
            ref={scrollContainerRef}
            className="flex overflow-x-auto scrollbar-hide space-x-6 pb-6"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {tests.map((test) => (
              <div
                key={test.id}
                className="flex-shrink-0 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden"
              >
                <div className="p-6">
                  {/* Category and Discount */}
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getCategoryColor(test.category)}`}>
                      {test.category}
                    </span>
                    {test.discountPercentage > 0 && (
                      <div className="text-xs font-medium text-green-600 dark:text-green-400">
                        {test.discountPercentage}% OFF
                      </div>
                    )}
                  </div>

                  {/* Test Image */}
                  {test.image && (
                    <div className="mb-4 h-48 w-full rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                      <img 
                        src={test.image} 
                        alt={test.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentElement.classList.add('flex', 'items-center', 'justify-center');
                          e.target.parentElement.innerHTML = '<Activity className="h-16 w-16 text-blue-600 dark:text-blue-400" />';
                        }}
                      />
                    </div>
                  )}

                  {/* Test Title */}
                  <h3 
                    onClick={() => handleBookNow(test)}
                    className="text-lg font-bold text-gray-900 dark:text-white mb-4 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer line-clamp-2 h-14"
                  >
                    {test.title}
                  </h3>

                  {/* Test Details */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mr-3">
                        <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">
                          {test.parameters}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Comprehensive Analysis</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Report time: {test.reportTime || '24 hours'}
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="mb-6">
                    <div className="flex items-baseline space-x-3">
                      <span className="text-2xl font-bold text-blue-900 dark:text-blue-300">
                        {formatIndianRupee(test.discountedPrice)}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">per test</span>
                    </div>
                    {test.discountPercentage > 0 && (
                      <div className="mt-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400 line-through mr-2">
                          {formatIndianRupee(test.originalPrice)}
                        </span>
                        <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                          Save {test.discountPercentage}%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Book Now Button */}
                  <button
                    onClick={() => handleBookNow(test)}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-[1.02] shadow-md hover:shadow-lg"
                  >
                    Book Test Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* View All Button */}
        <div className="text-center mt-10">
          <button 
            onClick={handleViewAllTests}
            className="px-8 py-3.5 bg-white dark:bg-gray-800 border-2 border-blue-700 dark:border-blue-500 text-blue-700 dark:text-blue-400 font-semibold rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-300 shadow-sm"
          >
            View All Tests
          </button>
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
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </section>
  );
}

export default BookTest;