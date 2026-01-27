import React, { useState, useEffect, useRef } from 'react';
import { Stethoscope, Clock, Shield, ChevronLeft, ChevronRight, Activity } from 'lucide-react';

function BookTest() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef(null);

  const tests = [
    {
      id: 'CG41',
      title: 'CEP 8, Trisomy 8 By FISH',
      parameters: '1 Parameters',
      originalPrice: '₹4700',
      discountedPrice: '₹4700',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/cep-8-trisomy-8-by-fish',
      category: 'Genetic Testing'
    },
    {
      id: 'CL119',
      title: 'Thyroid Profile Total',
      parameters: '3 Parameters',
      originalPrice: '₹550',
      discountedPrice: '₹550',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/thyroid-profile-total',
      category: 'Hormone Test'
    },
    {
      id: 'HM05',
      title: 'Complete Blood Count (CBC)',
      parameters: '29 Parameters',
      originalPrice: '₹350',
      discountedPrice: '₹350',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/complete-blood-count-cbc',
      category: 'Blood Test'
    },
    {
      id: 'HM16',
      title: 'Platelet Count',
      parameters: '1 Parameters',
      originalPrice: '₹50',
      discountedPrice: '₹50',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/platelet-count',
      category: 'Blood Test'
    },
    {
      id: 'MB141',
      title: 'Acute Lymphoblastic Leukemia by PCR',
      parameters: '1 Parameters',
      originalPrice: '₹8000',
      discountedPrice: '₹8000',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/acute-lymphoblastic-leukemia-by-pcr',
      category: 'Cancer Test'
    },
    {
      id: 'MB24',
      title: 'Clostridium Difficile, PCR',
      parameters: '1 Parameters',
      originalPrice: '₹4300',
      discountedPrice: '₹4300',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/clostridium-difficile-pcr',
      category: 'Microbiology'
    },
    {
      id: 'BC01',
      title: 'Adenosine Deaminase (ADA)',
      parameters: '10 Parameters',
      originalPrice: '₹675',
      discountedPrice: '₹675',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/adenosine-deaminase-ada',
      category: 'Biochemistry'
    },
    {
      id: 'SE187',
      title: 'Rapid Filaria Antigen Detection',
      parameters: '1 Parameters',
      originalPrice: '₹950',
      discountedPrice: '₹950',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/rapid-filaria-antigen-detection',
      category: 'Serology'
    },
    {
      id: 'PL152',
      title: 'Lipistar Panel',
      parameters: '8 Parameters',
      originalPrice: '₹650',
      discountedPrice: '₹650',
      discount: '0%',
      link: 'https://www.pathkindlabs.com/diagnostic/lipistar-panel',
      category: 'Panel Test'
    }
  ];

  // Auto scroll effect - every 4 seconds
  useEffect(() => {
    if (isPaused) return;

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
  }, [isPaused, tests.length]);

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

  const handleBookNow = (link) => {
    window.open(link, '_blank');
  };

  // Get category color
  const getCategoryColor = (category) => {
    const colors = {
      'Blood Test': 'bg-red-100 text-red-700',
      'Hormone Test': 'bg-purple-100 text-purple-700',
      'Genetic Testing': 'bg-blue-100 text-blue-700',
      'Cancer Test': 'bg-pink-100 text-pink-700',
      'Microbiology': 'bg-green-100 text-green-700',
      'Biochemistry': 'bg-yellow-100 text-yellow-700',
      'Serology': 'bg-indigo-100 text-indigo-700',
      'Panel Test': 'bg-teal-100 text-teal-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  // Mobile view - show one card at a time
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    const currentTest = tests[currentIndex];
    
    return (
      <section className="py-12 bg-gradient-to-b from-white to-blue-50">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Activity className="h-8 w-8 text-blue-600" />
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Book Diagnostic Tests</h2>
            </div>
            <p className="text-gray-600 max-w-2xl mx-auto">Get accurate diagnostic tests from NABL accredited labs with home collection facility</p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="text-center p-4 bg-white rounded-xl shadow-sm">
              <Stethoscope className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <div className="text-sm font-semibold text-gray-800">Expert Doctors</div>
            </div>
            <div className="text-center p-4 bg-white rounded-xl shadow-sm">
              <Clock className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <div className="text-sm font-semibold text-gray-800">Same Day Reports</div>
            </div>
            <div className="text-center p-4 bg-white rounded-xl shadow-sm">
              <Shield className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <div className="text-sm font-semibold text-gray-800">NABL Accredited</div>
            </div>
          </div>

          {/* Mobile Carousel */}
          <div className="relative">
            {/* Current Test Card */}
            <div 
              className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mx-auto max-w-sm"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="p-6">
                {/* Category Badge */}
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getCategoryColor(currentTest.category)}`}>
                    {currentTest.category}
                  </span>
                  <div className="text-xs font-medium text-gray-500">{currentTest.id}</div>
                </div>

                {/* Test Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-4 line-clamp-2 h-14">
                  {currentTest.title}
                </h3>

                {/* Test Details */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center mr-3">
                      <Activity className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{currentTest.parameters}</div>
                      <div className="text-xs text-gray-500">Comprehensive Analysis</div>
                    </div>
                  </div>
                </div>

                {/* Pricing */}
                <div className="mb-6">
                  <div className="flex items-baseline space-x-3">
                    <span className="text-3xl font-bold text-blue-900">{currentTest.discountedPrice}</span>
                    <span className="text-gray-500">per test</span>
                  </div>
                  {currentTest.discount !== '0%' && (
                    <div className="mt-2">
                      <span className="text-sm text-gray-500 line-through mr-2">{currentTest.originalPrice}</span>
                      <span className="text-sm font-semibold text-green-600">Save {currentTest.discount}</span>
                    </div>
                  )}
                </div>

                {/* Book Now Button */}
                <button
                  onClick={() => handleBookNow(currentTest.link)}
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
                className="w-12 h-12 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-lg"
                aria-label="Previous test"
              >
                <ChevronLeft className="h-6 w-6 text-gray-600" />
              </button>
              
              {/* Indicator Dots */}
              <div className="flex space-x-2">
                {tests.slice(0, 5).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      index === currentIndex ? 'bg-blue-600 w-8' : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                    aria-label={`Go to test ${index + 1}`}
                  />
                ))}
              </div>
              
              <button
                onClick={scrollRight}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                className="w-12 h-12 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-lg"
                aria-label="Next test"
              >
                <ChevronRight className="h-6 w-6 text-gray-600" />
              </button>
            </div>
          </div>

          {/* View All Button */}
          <div className="text-center mt-10">
            <button className="px-8 py-3.5 bg-white border-2 border-blue-700 text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transition-colors duration-300 shadow-sm">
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
      className="py-16 bg-gradient-to-b from-white to-blue-50"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Activity className="h-10 w-10 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">Book Diagnostic Tests</h2>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">Get accurate diagnostic tests from NABL accredited labs with home collection facility</p>
        </div>

        {/* Features */}
        <div className="flex justify-center space-x-6 mb-12">
          <div className="flex items-center space-x-3 bg-white px-6 py-4 rounded-xl shadow-sm">
            <Stethoscope className="h-6 w-6 text-blue-600" />
            <div>
              <div className="font-semibold text-gray-900">Expert Doctors</div>
              <div className="text-sm text-gray-600">Certified professionals</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-white px-6 py-4 rounded-xl shadow-sm">
            <Clock className="h-6 w-6 text-blue-600" />
            <div>
              <div className="font-semibold text-gray-900">Same Day Reports</div>
              <div className="text-sm text-gray-600">Quick results</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-white px-6 py-4 rounded-xl shadow-sm">
            <Shield className="h-6 w-6 text-blue-600" />
            <div>
              <div className="font-semibold text-gray-900">NABL Accredited</div>
              <div className="text-sm text-gray-600">Quality assured</div>
            </div>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-semibold text-gray-800">Popular Diagnostic Tests</h3>
          <div className="flex space-x-3">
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
                className="flex-shrink-0 w-80 bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden"
              >
                <div className="p-6">
                  {/* Category and ID */}
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getCategoryColor(test.category)}`}>
                      {test.category}
                    </span>
                    <div className="text-xs font-medium text-gray-500">{test.id}</div>
                  </div>

                  {/* Test Title */}
                  <h3 className="text-lg font-bold text-gray-900 mb-4 hover:text-blue-600 transition-colors cursor-pointer line-clamp-2 h-14">
                    {test.title}
                  </h3>

                  {/* Test Details */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mr-3">
                        <Activity className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{test.parameters}</div>
                        <div className="text-xs text-gray-500">Comprehensive Analysis</div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="mb-6">
                    <div className="flex items-baseline space-x-3">
                      <span className="text-2xl font-bold text-blue-900">{test.discountedPrice}</span>
                      <span className="text-gray-500">per test</span>
                    </div>
                    {test.discount !== '0%' && (
                      <div className="mt-2">
                        <span className="text-sm text-gray-500 line-through mr-2">{test.originalPrice}</span>
                        <span className="text-sm font-semibold text-green-600">Save {test.discount}</span>
                      </div>
                    )}
                  </div>

                  {/* Book Now Button */}
                  <button
                    onClick={() => handleBookNow(test.link)}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-[1.02] shadow-md hover:shadow-lg"
                  >
                    Book Test Now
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