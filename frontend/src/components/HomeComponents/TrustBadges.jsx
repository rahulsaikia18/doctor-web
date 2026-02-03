import React, { useEffect, useRef } from 'react';
// Import your local images
import cmcImage from './img/cmc.jpeg';
import isoImage from './img/iso.jpg';
import udyamImage from './img/udyam.jpeg';
import ukImage from './img/uk.jpeg';

function TrustBadges() {
  const scrollContainerRef = useRef(null);

  // Certificate data
  const certificates = [
    {
      id: 1,
      image: cmcImage,
      alt: 'NABL Certificate'
    },
    {
      id: 2,
      image: isoImage,
      alt: 'ISO 9001 Certificate'
    },
    {
      id: 3,
      image: udyamImage,
      alt: 'Udyam Certificate'
    },
    {
      id: 4,
      image: ukImage,
      alt: 'UK Certificate'
    }
  ];

  // Duplicate for seamless scroll
  const duplicatedCertificates = [...certificates, ...certificates, ...certificates];

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let scrollSpeed = 1.2;
    let animationId;
    let isPaused = false;

    const autoScroll = () => {
      if (!isPaused) {
        scrollContainer.scrollLeft += scrollSpeed;
        
        // Reset for infinite scroll
        if (scrollContainer.scrollLeft >= scrollContainer.scrollWidth / 3) {
          scrollContainer.scrollLeft = 0;
        }
      }
      animationId = requestAnimationFrame(autoScroll);
    };

    // Start auto-scroll
    animationId = requestAnimationFrame(autoScroll);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="relative max-w-7xl mx-auto">
        {/* Horizontal Auto-Scrolling Container */}
        <div
          ref={scrollContainerRef}
          className="flex overflow-hidden py-8"
        >
          {/* Certificates Container */}
          <div className="flex items-center gap-12 px-8">
            {duplicatedCertificates.map((cert, index) => (
              <div
                key={`${cert.id}-${index}`}
                className="flex-shrink-0"
              >
                {/* Certificate Frame */}
                <div className="relative group">
                  {/* Gold/Silver Frame Effect */}
                  <div className="absolute -inset-4 bg-gradient-to-r from-amber-100 via-gray-50 to-amber-100 rounded-2xl opacity-0 group-hover:opacity-40 transition-all duration-500 blur-xl"></div>
                  
                  {/* Certificate Container */}
                  <div className="relative bg-white rounded-xl shadow-lg p-6 transition-all duration-300 group-hover:shadow-2xl group-hover:scale-[1.02]">
                    {/* Decorative Corner Elements */}
                    <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-amber-400 rounded-tl-lg"></div>
                    <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-amber-400 rounded-tr-lg"></div>
                    <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-amber-400 rounded-bl-lg"></div>
                    <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-amber-400 rounded-br-lg"></div>
                    
                    {/* Certificate Image */}
                    <div className="w-64 h-64 relative overflow-hidden rounded-lg bg-gradient-to-br from-gray-50 to-white p-2">
                      {/* Inner border */}
                      <div className="absolute inset-2 border border-gray-100 rounded-md pointer-events-none"></div>
                      
                      {/* Certificate Seal Effect */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-gradient-to-br from-amber-100 to-transparent rounded-full opacity-0 group-hover:opacity-40 blur-md transition-opacity duration-500"></div>
                      
                      {/* Certificate Image */}
                      <img
                        src={cert.image}
                        alt={cert.alt}
                        className="w-full h-full object-contain transition-all duration-500 group-hover:scale-105"
                      />
                      
                      {/* Shine effect on hover */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    </div>
                    
                    {/* Subtle Badge Indicator */}
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                      <div className="w-3 h-3 bg-gradient-to-r from-amber-400 to-amber-300 rounded-full opacity-80 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                  </div>
                  
                  {/* Floating Glow Effect */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-amber-400/20 via-transparent to-amber-400/20 rounded-xl opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Side Fades with gradient */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-gray-100 via-gray-100/80 to-transparent pointer-events-none"></div>
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-gray-100 via-gray-100/80 to-transparent pointer-events-none"></div>
        
        {/* Decorative Dots */}
        <div className="absolute -bottom-6 left-0 right-0 flex justify-center space-x-2">
          {[1, 2, 3, 4].map((dot) => (
            <div 
              key={dot} 
              className="w-2 h-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 opacity-60"
            ></div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .overflow-hidden {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .overflow-hidden::-webkit-scrollbar {
          display: none;
        }
        
        /* Smooth scrolling animation */
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        
        .group:hover .certificate-image {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}

export default TrustBadges;