import React, { useEffect, useRef, useState } from "react";
import { Star, Quote, User, ChevronLeft, ChevronRight } from "lucide-react";

function Testimonial() {
  const scrollContainerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
      id: 1,
      name: "Rajesh Kumar",
      role: "Patient",
      location: "Delhi",
      rating: 5,
      content:
        "Excellent service! The home collection was prompt and the reports were accurate. Highly recommended for reliable diagnostic services.",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
      date: "2 days ago",
    },
    {
      id: 2,
      name: "Priya Sharma",
      role: "Corporate Employee",
      location: "Mumbai",
      rating: 5,
      content:
        "Pathkind Labs provided excellent service for our company health checkup. Professional staff and timely reports. Will definitely use again!",
      avatar:
        "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
      date: "1 week ago",
    },
    {
      id: 3,
      name: "Dr. Anil Verma",
      role: "Medical Professional",
      location: "Bangalore",
      rating: 4,
      content:
        "As a doctor, I trust Pathkind Labs for accurate results. Their NABL accreditation and quality standards are commendable.",
      avatar:
        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop&crop=face",
      date: "3 weeks ago",
    },
    {
      id: 4,
      name: "Sunita Patel",
      role: "Homemaker",
      location: "Ahmedabad",
      rating: 5,
      content:
        "Very convenient home collection service. The technician was polite and professional. Reports were delivered on time.",
      avatar:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face",
      date: "2 months ago",
    },
    {
      id: 5,
      name: "Rohit Mehta",
      role: "Business Owner",
      location: "Chennai",
      rating: 5,
      content:
        "Used their services for annual health checkup. Everything was perfect - from booking to report delivery. Great value for money.",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face",
      date: "1 month ago",
    },
    {
      id: 6,
      name: "Dr. Neha Gupta",
      role: "Gynecologist",
      location: "Kolkata",
      rating: 4,
      content:
        "Reliable test results with quick turnaround time. My patients trust their services. Keep up the good work!",
      avatar:
        "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=200&h=200&fit=crop&crop=face",
      date: "2 weeks ago",
    },
  ];

  // Duplicate testimonials for seamless infinite scroll
  const duplicatedTestimonials = [...testimonials, ...testimonials];

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let scrollSpeed = 0.8; // Adjust speed here
    let animationId;
    let isPaused = false;

    const autoScroll = () => {
      if (!isPaused) {
        scrollContainer.scrollLeft += scrollSpeed;

        // Calculate current index for dots
        const containerWidth = scrollContainer.clientWidth;
        const cardWidth = containerWidth / 3; // Assuming 3 cards visible
        const newIndex =
          Math.floor(scrollContainer.scrollLeft / cardWidth) %
          testimonials.length;
        setCurrentIndex(newIndex);

        // Reset to start when reaching half way for infinite effect
        if (
          scrollContainer.scrollLeft >=
          (scrollContainer.scrollWidth - containerWidth) / 2
        ) {
          scrollContainer.scrollLeft = 0;
        }
      }
      animationId = requestAnimationFrame(autoScroll);
    };

    const handleMouseEnter = () => {
      isPaused = true;
      scrollContainer.style.scrollBehavior = "smooth";
    };

    const handleMouseLeave = () => {
      isPaused = false;
      scrollContainer.style.scrollBehavior = "auto";
    };

    scrollContainer.addEventListener("mouseenter", handleMouseEnter);
    scrollContainer.addEventListener("mouseleave", handleMouseLeave);

    // Start auto-scroll
    animationId = requestAnimationFrame(autoScroll);

    return () => {
      cancelAnimationFrame(animationId);
      scrollContainer.removeEventListener("mouseenter", handleMouseEnter);
      scrollContainer.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [testimonials.length]);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const cardWidth = container.clientWidth / 3;
      container.scrollBy({ left: -cardWidth, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const cardWidth = container.clientWidth / 3;
      container.scrollBy({ left: cardWidth, behavior: "smooth" });
    }
  };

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
            Hear from thousands of satisfied customers who trust us for their
            healthcare needs
          </p>
        </div>

        {/* Horizontal Scrolling Container */}
        <div className="relative">
          {/* Navigation Buttons */}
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

          {/* Scrolling Container */}
          <div
            ref={scrollContainerRef}
            className="flex overflow-x-hidden py-4"
            style={{ scrollBehavior: "auto" }}
          >
            {/* Testimonials Row */}
            <div className="flex space-x-6 px-4">
              {duplicatedTestimonials.map((testimonial, index) => (
                <div
                  key={`${testimonial.id}-${index}`}
                  className="flex-shrink-0 w-96"
                >
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 h-full hover:shadow-xl transition-shadow duration-300">
                    {/* Quote Icon */}
                    <div className="mb-4">
                      <Quote className="h-8 w-8 text-blue-500/20" />
                    </div>

                    {/* Rating */}
                    <div className="flex items-center mb-4">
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

                    {/* Testimonial Content */}
                    <p className="text-gray-600 mb-6 leading-relaxed italic">
                      "{testimonial.content}"
                    </p>

                    {/* User Info */}
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                        <img
                          src={testimonial.avatar}
                          alt={testimonial.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">
                          {testimonial.name}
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

          {/* Side Fades */}
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-blue-50 to-transparent pointer-events-none"></div>
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-blue-50 to-transparent pointer-events-none"></div>
        </div>

        {/* Dots Indicator */}
        <div className="flex justify-center space-x-2 mt-8">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                if (scrollContainerRef.current) {
                  const container = scrollContainerRef.current;
                  const cardWidth = container.clientWidth / 3;
                  container.scrollTo({
                    left: cardWidth * index,
                    behavior: "smooth",
                  });
                }
              }}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                index === currentIndex
                  ? "w-8 bg-blue-600"
                  : "bg-gray-300 hover:bg-gray-400"
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Custom CSS */}
      <style jsx>{`
        .overflow-x-hidden {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .overflow-x-hidden::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}

export default Testimonial;
