import React, { useEffect, useRef, useState } from "react";
import { Star, Quote, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import api from "../../services/api";

function Testimonial() {
  const scrollContainerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Format date for display
  const formatDateForDisplay = (dateString) => {
    if (!dateString) return 'Recently';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
      return `${Math.floor(diffDays / 365)} years ago`;
    } catch (e) {
      return 'Recently';
    }
  };

  // Generate avatar based on name initials
  const generateAvatar = (name) => {
    const initials = name ? name.charAt(0).toUpperCase() : 'U';
    const colors = [
      'bg-blue-100 text-blue-600',
      'bg-green-100 text-green-600',
      'bg-purple-100 text-purple-600',
      'bg-red-100 text-red-600',
      'bg-yellow-100 text-yellow-600'
    ];
    const colorIndex = name ? name.charCodeAt(0) % colors.length : 0;
    
    return (
      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${colors[colorIndex]} font-bold text-lg`}>
        {initials}
      </div>
    );
  };

  // Fetch testimonials from API
  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching testimonials from API...');
      
      // Your current endpoint - based on your backend code
      const response = await api.get('/testimonials');
      
      console.log('API Response:', response.data);
      
      if (response.data.success) {
        const testimonialsData = response.data.testimonials || [];
        
        console.log('Testimonials received:', testimonialsData.length);
        
        // Format testimonials for the component
        const formattedTestimonials = testimonialsData.map((testimonial) => {
          let avatarComponent;
          
          // Check if testimonial has an image
          if (testimonial.image && testimonial.image.trim() !== '') {
            avatarComponent = (
              <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // If image fails to load, generate avatar from name
                    e.target.style.display = 'none';
                    const parent = e.target.parentElement;
                    const name = testimonial.name || 'Customer';
                    const initials = name.charAt(0).toUpperCase();
                    const colors = ['bg-blue-100 text-blue-600', 'bg-green-100 text-green-600', 'bg-purple-100 text-purple-600'];
                    const colorIndex = name.charCodeAt(0) % colors.length;
                    
                    parent.innerHTML = '';
                    parent.className = `w-12 h-12 rounded-full flex items-center justify-center ${colors[colorIndex]} font-bold text-lg mr-4`;
                    parent.textContent = initials;
                  }}
                />
              </div>
            );
          } else {
            // No image, generate avatar from name
            avatarComponent = generateAvatar(testimonial.name);
          }
          
          return {
            id: testimonial._id,
            name: testimonial.name || 'Anonymous',
            role: testimonial.designation || 'Customer',
            location: 'India', // Add location to your model if needed
            rating: testimonial.rating || 5,
            content: testimonial.comment || '',
            avatar: avatarComponent,
            date: formatDateForDisplay(testimonial.createdAt),
            isFeatured: testimonial.featured || false,
            verified: testimonial.verified || true
          };
        });
        
        console.log('Formatted testimonials:', formattedTestimonials.length);
        setTestimonials(formattedTestimonials);
        
      } else {
        throw new Error(response.data.message || 'Failed to fetch testimonials');
      }
    } catch (err) {
      console.error('Error fetching testimonials:', err);
      setError(err.message || 'Unable to load testimonials. Please try again later.');
      
      // Set empty state
      setTestimonials([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle manual navigation
  const scrollLeft = () => {
    if (scrollContainerRef.current && testimonials.length > 0) {
      const container = scrollContainerRef.current;
      const cardWidth = container.clientWidth / 3;
      container.scrollBy({ left: -cardWidth, behavior: "smooth" });
      
      // Update current index
      setCurrentIndex(prev => {
        const newIndex = prev - 1;
        return newIndex < 0 ? testimonials.length - 1 : newIndex;
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current && testimonials.length > 0) {
      const container = scrollContainerRef.current;
      const cardWidth = container.clientWidth / 3;
      container.scrollBy({ left: cardWidth, behavior: "smooth" });
      
      // Update current index
      setCurrentIndex(prev => {
        const newIndex = prev + 1;
        return newIndex >= testimonials.length ? 0 : newIndex;
      });
    }
  };

  // Handle dot click
  const handleDotClick = (index) => {
    if (scrollContainerRef.current && testimonials.length > 0) {
      const container = scrollContainerRef.current;
      const cardWidth = container.clientWidth / 3;
      container.scrollTo({
        left: cardWidth * index,
        behavior: "smooth",
      });
      setCurrentIndex(index);
    }
  };

  // Fetch testimonials on component mount
  useEffect(() => {
    fetchTestimonials();
  }, []);

  // Loading state
  if (loading && testimonials.length === 0) {
    return (
      <section className="py-16 bg-gradient-to-b from-white to-blue-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Quote className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our <span className="text-blue-700">Patients Say</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Loading testimonials from our database...
            </p>
          </div>
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="py-16 bg-gradient-to-b from-white to-blue-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Quote className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our <span className="text-blue-700">Patients Say</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto mb-4">
              {error}
            </p>
            <button
              onClick={fetchTestimonials}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  // No testimonials state
  if (testimonials.length === 0 && !loading) {
    return (
      <section className="py-16 bg-gradient-to-b from-white to-blue-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Quote className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our <span className="text-blue-700">Patients Say</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              No testimonials available yet. Be the first to share your experience!
            </p>
            <div className="mt-6">
              <p className="text-sm text-gray-500 mb-2">
                Add testimonials from the admin panel to see them here.
              </p>
              <button
                onClick={fetchTestimonials}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                Check Again
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gradient-to-b from-white to-blue-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <Quote className="h-8 w-8 text-blue-600" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            What Our <span className="text-blue-700">Patients Say</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Hear from our satisfied customers who trust us for their healthcare needs
          </p>
          {testimonials.length > 0 && (
            <div className="mt-2 text-sm text-gray-500">
              {testimonials.length} Happy Patients
            </div>
          )}
        </div>

        {/* Horizontal Scrolling Container */}
        <div className="relative">
          {/* Navigation Buttons - Only show if we have more than 1 testimonial */}
          {testimonials.length > 1 && (
            <>
              <button
                onClick={scrollLeft}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-20 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-50 transition-colors"
                aria-label="Previous testimonials"
              >
                <ChevronLeft className="h-6 w-6 text-gray-700" />
              </button>

              <button
                onClick={scrollRight}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-20 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-50 transition-colors"
                aria-label="Next testimonials"
              >
                <ChevronRight className="h-6 w-6 text-gray-700" />
              </button>
            </>
          )}

          {/* Scrolling Container */}
          <div
            ref={scrollContainerRef}
            className="flex overflow-x-auto py-4 scrollbar-hide"
            style={{ scrollBehavior: "smooth" }}
          >
            {/* Testimonials Row - NO DUPLICATION */}
            <div className="flex space-x-6 px-4">
              {testimonials.map((testimonial, index) => (
                <div
                  key={`${testimonial.id}-${index}`}
                  className="flex-shrink-0 w-80 md:w-96"
                >
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 h-full hover:shadow-xl transition-shadow duration-300">
                    {/* Quote Icon */}
                    <div className="mb-4">
                      <Quote className="h-8 w-8 text-blue-500/20" />
                    </div>

                    {/* Rating and Verified Badge */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-5 w-5 ${i < testimonial.rating ? "text-yellow-400 fill-current" : "text-gray-300"}`}
                          />
                        ))}
                        <span className="ml-2 text-sm font-semibold text-gray-700">
                          {testimonial.rating}.0
                        </span>
                      </div>
                      {testimonial.isFeatured && (
                        <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                          Featured
                        </span>
                      )}
                    </div>

                    {/* Testimonial Content */}
                    <p className="text-gray-600 mb-6 leading-relaxed italic line-clamp-3">
                      "{testimonial.content}"
                    </p>

                    {/* User Info */}
                    <div className="flex items-center">
                      {testimonial.avatar}
                      <div>
                        <div className="flex items-center">
                          <div className="font-semibold text-gray-900">
                            {testimonial.name}
                          </div>
                          {testimonial.verified && (
                            <span className="ml-2 text-blue-600" title="Verified">
                              ✓
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          {testimonial.role} • {testimonial.location}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {testimonial.date}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Side Fades - Only show if we have testimonials */}
          {testimonials.length > 0 && (
            <>
              <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-blue-50 to-transparent pointer-events-none"></div>
              <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-blue-50 to-transparent pointer-events-none"></div>
            </>
          )}
        </div>

        {/* Dots Indicator - Only show if we have more than 1 testimonial */}
        {testimonials.length > 1 && (
          <div className="flex justify-center space-x-2 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => handleDotClick(index)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  index === currentIndex
                    ? "w-8 bg-blue-600"
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        )}

        {/* Stats and Refresh Button */}
        <div className="flex flex-col md:flex-row justify-center items-center mt-8 space-y-4 md:space-y-0 md:space-x-8">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-700">
              {testimonials.length}
            </div>
            <div className="text-sm text-gray-600">Total Testimonials</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {testimonials.length > 0 
                ? (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1)
                : '0.0'
              }
            </div>
            <div className="text-sm text-gray-600">Avg. Rating</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {testimonials.filter(t => t.rating === 5).length}
            </div>
            <div className="text-sm text-gray-600">5-Star Reviews</div>
          </div>
          
          <button
            onClick={fetchTestimonials}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-50"
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Quote className="h-4 w-4" />
            )}
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
        </div>

        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-8 p-4 bg-gray-100 rounded-lg text-sm">
            <div className="font-medium text-gray-700 mb-2">Debug Info:</div>
            <div className="text-gray-600">
              <div>Testimonials loaded: {testimonials.length}</div>
              <div>Current index: {currentIndex}</div>
              <div>API Endpoint: /testimonials/all</div>
            </div>
          </div>
        )}
      </div>

      {/* Custom CSS */}
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </section>
  );
}

export default Testimonial;